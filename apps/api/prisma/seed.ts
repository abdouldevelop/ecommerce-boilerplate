import { PrismaClient, UserRole, ProductStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main(): Promise<void> {
  console.log('Seeding database...');

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@eshop.ci' },
    update: {},
    create: {
      email: 'admin@eshop.ci',
      password: adminPassword,
      firstName: 'Admin',
      lastName: 'E-Shop',
      phone: '+2250700000000',
      role: UserRole.ADMIN,
    },
  });
  console.log(`Admin created: ${admin.email}`);

  // Create test customer
  const customerPassword = await bcrypt.hash('client123', 12);
  const customer = await prisma.user.upsert({
    where: { email: 'client@eshop.ci' },
    update: {},
    create: {
      email: 'client@eshop.ci',
      password: customerPassword,
      firstName: 'Jean',
      lastName: 'Kouassi',
      phone: '+2250700000001',
      role: UserRole.CUSTOMER,
    },
  });
  console.log(`Customer created: ${customer.email}`);

  // Create categories
  const categories = await Promise.all([
    prisma.category.upsert({
      where: { slug: 'electronique' },
      update: {},
      create: {
        name: 'Electronique',
        slug: 'electronique',
        description: 'Appareils electroniques et gadgets',
      },
    }),
    prisma.category.upsert({
      where: { slug: 'mode' },
      update: {},
      create: {
        name: 'Mode',
        slug: 'mode',
        description: 'Vetements et accessoires',
      },
    }),
    prisma.category.upsert({
      where: { slug: 'maison' },
      update: {},
      create: {
        name: 'Maison',
        slug: 'maison',
        description: 'Meubles et decoration',
      },
    }),
    prisma.category.upsert({
      where: { slug: 'beaute' },
      update: {},
      create: {
        name: 'Beaute',
        slug: 'beaute',
        description: 'Produits de beaute et soins',
      },
    }),
  ]);
  console.log(`${categories.length} categories created`);

  // Create products
  const products = [
    {
      name: 'Smartphone Galaxy S24',
      slug: 'smartphone-galaxy-s24',
      description: 'Dernier smartphone Samsung avec camera 200MP',
      price: 450000,
      comparePrice: 550000,
      stock: 25,
      featured: true,
      status: ProductStatus.ACTIVE,
      categoryId: categories[0].id,
      images: ['/images/products/phone1.jpg'],
    },
    {
      name: 'Laptop ProBook 450',
      slug: 'laptop-probook-450',
      description: 'Ordinateur portable professionnel 15.6 pouces',
      price: 380000,
      stock: 15,
      featured: true,
      status: ProductStatus.ACTIVE,
      categoryId: categories[0].id,
      images: ['/images/products/laptop1.jpg'],
    },
    {
      name: 'Ecouteurs Bluetooth',
      slug: 'ecouteurs-bluetooth',
      description: 'Ecouteurs sans fil avec reduction de bruit',
      price: 35000,
      comparePrice: 45000,
      stock: 100,
      featured: false,
      status: ProductStatus.ACTIVE,
      categoryId: categories[0].id,
      images: ['/images/products/earbuds1.jpg'],
    },
    {
      name: 'Robe Wax Moderne',
      slug: 'robe-wax-moderne',
      description: 'Robe en tissu wax avec coupe moderne',
      price: 25000,
      stock: 50,
      featured: true,
      status: ProductStatus.ACTIVE,
      categoryId: categories[1].id,
      images: ['/images/products/dress1.jpg'],
    },
    {
      name: 'Chemise Bazin',
      slug: 'chemise-bazin',
      description: 'Chemise homme en bazin riche brode',
      price: 35000,
      comparePrice: 40000,
      stock: 30,
      featured: false,
      status: ProductStatus.ACTIVE,
      categoryId: categories[1].id,
      images: ['/images/products/shirt1.jpg'],
    },
    {
      name: 'Canape 3 Places',
      slug: 'canape-3-places',
      description: 'Canape confortable 3 places en tissu',
      price: 185000,
      stock: 8,
      featured: true,
      status: ProductStatus.ACTIVE,
      categoryId: categories[2].id,
      images: ['/images/products/sofa1.jpg'],
    },
    {
      name: 'Creme Eclaircissante Bio',
      slug: 'creme-eclaircissante-bio',
      description: 'Creme de soin naturelle et eclaircissante',
      price: 12000,
      stock: 200,
      featured: false,
      status: ProductStatus.ACTIVE,
      categoryId: categories[3].id,
      images: ['/images/products/cream1.jpg'],
    },
    {
      name: 'Parfum Collection Africaine',
      slug: 'parfum-collection-africaine',
      description: 'Parfum aux essences africaines 100ml',
      price: 28000,
      comparePrice: 35000,
      stock: 45,
      featured: true,
      status: ProductStatus.ACTIVE,
      categoryId: categories[3].id,
      images: ['/images/products/perfume1.jpg'],
    },
  ];

  for (const product of products) {
    await prisma.product.upsert({
      where: { slug: product.slug },
      update: {},
      create: product,
    });
  }
  console.log(`${products.length} products created`);

  // Create cart for customer
  await prisma.cart.upsert({
    where: { userId: customer.id },
    update: {},
    create: {
      userId: customer.id,
    },
  });
  console.log('Cart created for customer');

  // Create address for customer
  await prisma.address.create({
    data: {
      userId: customer.id,
      label: 'Domicile',
      fullName: 'Jean Kouassi',
      phone: '+2250700000001',
      street: 'Rue des Jardins, Cocody',
      city: 'Abidjan',
      commune: 'Cocody',
      country: 'CI',
      isDefault: true,
    },
  });
  console.log('Address created for customer');

  console.log('Seeding completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
