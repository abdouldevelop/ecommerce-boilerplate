import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { OrderStatus } from '@prisma/client';
import { OrdersService } from './orders.service';
import { PrismaService } from '../prisma/prisma.service';

describe('OrdersService', () => {
  let service: OrdersService;
  let prisma: any;

  const mockOrder = {
    id: 'order-1',
    orderNumber: 'CMD-260315-0001',
    userId: 'user-1',
    status: OrderStatus.PENDING,
    totalAmount: 50000,
    addressId: null,
    note: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    items: [],
    payment: null,
    address: null,
    user: { id: 'user-1', email: 'test@test.com', firstName: 'Test', lastName: 'User' },
  };

  beforeEach(async () => {
    prisma = {
      order: {
        create: jest.fn(),
        findMany: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
        count: jest.fn(),
        aggregate: jest.fn(),
      },
      cart: {
        findUnique: jest.fn(),
      },
      cartItem: {
        deleteMany: jest.fn(),
      },
      product: {
        update: jest.fn(),
      },
      $transaction: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrdersService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<OrdersService>(OrdersService);
  });

  describe('createFromCart', () => {
    it('should throw BadRequestException for empty cart', async () => {
      prisma.cart.findUnique.mockResolvedValue({ id: 'cart-1', items: [] });

      await expect(service.createFromCart('user-1', {})).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should throw BadRequestException when cart not found', async () => {
      prisma.cart.findUnique.mockResolvedValue(null);

      await expect(service.createFromCart('user-1', {})).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should throw BadRequestException for insufficient stock', async () => {
      prisma.cart.findUnique.mockResolvedValue({
        id: 'cart-1',
        items: [
          {
            id: 'item-1',
            productId: 'prod-1',
            quantity: 100,
            product: { name: 'Test', stock: 5, price: 10000 },
          },
        ],
      });

      await expect(service.createFromCart('user-1', {})).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('findById', () => {
    it('should return an order', async () => {
      prisma.order.findUnique.mockResolvedValue(mockOrder);

      const result = await service.findById('order-1', 'user-1', 'CUSTOMER');
      expect(result.orderNumber).toBe('CMD-260315-0001');
    });

    it('should throw NotFoundException', async () => {
      prisma.order.findUnique.mockResolvedValue(null);

      await expect(service.findById('nonexistent')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('updateStatus', () => {
    it('should update order status', async () => {
      prisma.order.findUnique.mockResolvedValue(mockOrder);
      prisma.order.update.mockResolvedValue({
        ...mockOrder,
        status: OrderStatus.CONFIRMED,
      });

      const result = await service.updateStatus('order-1', {
        status: OrderStatus.CONFIRMED,
      });
      expect(result.status).toBe(OrderStatus.CONFIRMED);
    });
  });

  describe('getStats', () => {
    it('should return order statistics', async () => {
      prisma.order.count.mockResolvedValueOnce(10);
      prisma.order.count.mockResolvedValueOnce(3);
      prisma.order.aggregate.mockResolvedValueOnce({
        _sum: { totalAmount: 500000 },
      });
      prisma.order.aggregate.mockResolvedValueOnce({
        _sum: { totalAmount: 350000 },
      });

      const stats = await service.getStats();

      expect(stats.totalOrders).toBe(10);
      expect(stats.pendingOrders).toBe(3);
      expect(stats.totalRevenue).toBe(500000);
      expect(stats.paidRevenue).toBe(350000);
    });
  });
});
