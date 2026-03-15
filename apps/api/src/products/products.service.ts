import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { Product, Prisma, ProductStatus } from '@prisma/client';
import slugify from 'slugify';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { QueryProductDto } from './dto/query-product.dto';

export interface PaginatedProducts {
  data: Product[];
  total: number;
  skip: number;
  take: number;
  hasMore: boolean;
}

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateProductDto): Promise<Product> {
    const slug = slugify(dto.name, { lower: true, strict: true });

    const existing = await this.prisma.product.findUnique({ where: { slug } });
    if (existing) {
      throw new ConflictException('A product with this name already exists');
    }

    return this.prisma.product.create({
      data: {
        ...dto,
        slug,
      },
      include: { category: true },
    });
  }

  async findAll(query: QueryProductDto): Promise<PaginatedProducts> {
    const {
      skip = 0,
      take = 20,
      search,
      categoryId,
      status,
      minPrice,
      maxPrice,
      featured,
    } = query;

    const where: Prisma.ProductWhereInput = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (categoryId) {
      where.categoryId = categoryId;
    }

    if (status) {
      where.status = status;
    } else {
      where.status = ProductStatus.ACTIVE;
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      where.price = {};
      if (minPrice !== undefined) where.price.gte = minPrice;
      if (maxPrice !== undefined) where.price.lte = maxPrice;
    }

    if (featured !== undefined) {
      where.featured = featured;
    }

    const [data, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        skip,
        take: Math.min(take, 100),
        orderBy: { createdAt: 'desc' },
        include: { category: true },
      }),
      this.prisma.product.count({ where }),
    ]);

    return {
      data,
      total,
      skip,
      take,
      hasMore: skip + take < total,
    };
  }

  async findBySlug(slug: string): Promise<Product> {
    const product = await this.prisma.product.findUnique({
      where: { slug },
      include: { category: true },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product;
  }

  async findById(id: string): Promise<Product> {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: { category: true },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product;
  }

  async update(id: string, dto: UpdateProductDto): Promise<Product> {
    await this.findById(id);

    const data: Prisma.ProductUpdateInput = { ...dto };

    if (dto.name) {
      data.slug = slugify(dto.name, { lower: true, strict: true });
    }

    if (dto.categoryId) {
      data.category = { connect: { id: dto.categoryId } };
      delete (data as Record<string, unknown>).categoryId;
    }

    return this.prisma.product.update({
      where: { id },
      data,
      include: { category: true },
    });
  }

  async remove(id: string): Promise<Product> {
    await this.findById(id);
    return this.prisma.product.delete({ where: { id } });
  }

  async findFeatured(take = 8): Promise<Product[]> {
    return this.prisma.product.findMany({
      where: {
        featured: true,
        status: ProductStatus.ACTIVE,
      },
      take,
      orderBy: { createdAt: 'desc' },
      include: { category: true },
    });
  }

  async search(query: string, take = 10): Promise<Product[]> {
    return this.prisma.product.findMany({
      where: {
        status: ProductStatus.ACTIVE,
        OR: [
          { name: { contains: query, mode: 'insensitive' } },
          { description: { contains: query, mode: 'insensitive' } },
        ],
      },
      take,
      include: { category: true },
    });
  }
}
