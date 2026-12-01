import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding for Smart Restaurant Management System (v4)...');

  // 1. Clean existing records in correct foreign key order
  await prisma.menuItem.deleteMany();
  await prisma.category.deleteMany();
  await prisma.restaurantTable.deleteMany();
  await prisma.staff.deleteMany();
  await prisma.user.deleteMany();
  await prisma.role.deleteMany();
  await prisma.restaurantSettings.deleteMany();

  // 2. Seed Restaurant Settings with INR Currency
  const settings = await prisma.restaurantSettings.create({
    data: {
      restaurantName: 'Aura Grand Bistro',
      tagline: 'Fine Dining & Modern Gastronomy',
      branchName: 'Downtown Flagship',
      address: '450 Culinary Boulevard, Suite 100, Connaught Place, New Delhi',
      phone: '+91 (011) 4892-2041',
      email: 'concierge@aurabistro.com',
      currency: 'INR',
      currencySymbol: '₹',
      taxRate: 5.0, // 5% GST
      timezone: 'Asia/Kolkata',
      openingHours: '11:00 AM - 11:30 PM',
      receiptFooter: 'Thank you for dining with Aura. Please visit us again!',
      tableCount: 24,
    },
  });
  console.log('✅ Restaurant Settings seeded:', settings.restaurantName, `(${settings.currencySymbol} ${settings.currency})`);

  // 3. Seed Roles with granular permissions
  const rolesData = [
    {
      name: 'ADMIN',
      displayName: 'System Administrator',
      description: 'Unrestricted full access across all operational, financial, and management modules.',
      permissions: JSON.stringify([
        'dashboard:view',
        'orders:all',
        'tables:all',
        'kds:all',
        'menu:all',
        'inventory:all',
        'staff:all',
        'analytics:all',
        'settings:all',
      ]),
    },
    {
      name: 'MANAGER',
      displayName: 'General Manager',
      description: 'Operations oversight, table flow, inventory, staff schedule, and revenue reports.',
      permissions: JSON.stringify([
        'dashboard:view',
        'orders:all',
        'tables:all',
        'kds:view',
        'menu:edit',
        'inventory:edit',
        'staff:manage',
        'analytics:view',
      ]),
    },
    {
      name: 'WAITER',
      displayName: 'Floor Waiter / Server',
      description: 'Table seating assignments, live order taking, and ticket status monitoring.',
      permissions: JSON.stringify([
        'dashboard:view',
        'orders:create',
        'orders:view',
        'tables:view',
        'tables:assign',
        'menu:view',
      ]),
    },
    {
      name: 'KITCHEN',
      displayName: 'Kitchen Staff / Chef',
      description: 'Kitchen Display System (KDS), line station prep, and order readiness bump.',
      permissions: JSON.stringify([
        'dashboard:view',
        'kds:view',
        'kds:update',
        'orders:view',
        'menu:view',
        'menu:edit',
      ]),
    },
    {
      name: 'CASHIER',
      displayName: 'POS Cashier',
      description: 'Order billing settlement, receipts, payment recording, and takeaway counter.',
      permissions: JSON.stringify([
        'dashboard:view',
        'orders:view',
        'orders:settle',
        'tables:view',
        'menu:view',
      ]),
    },
  ];

  const roleMap: Record<string, string> = {};
  for (const r of rolesData) {
    const role = await prisma.role.create({ data: r });
    roleMap[role.name] = role.id;
  }
  console.log('✅ 5 Staff Roles seeded.');

  // 4. Seed Users and Staff Profiles for all 5 roles
  const saltRounds = 10;

  const usersData = [
    {
      email: 'admin@restaurant.com',
      username: 'admin',
      password: 'Admin@123',
      role: 'ADMIN',
      staff: {
        employeeId: 'EMP-001',
        firstName: 'Marco',
        lastName: 'Rossi',
        phone: '+91 98765 43210',
        position: 'Head Executive Chef & General Admin',
        shift: 'FLEXIBLE',
        hourlyRate: 1200.0,
      },
    },
    {
      email: 'manager@restaurant.com',
      username: 'manager',
      password: 'Manager@123',
      role: 'MANAGER',
      staff: {
        employeeId: 'EMP-002',
        firstName: 'Sarah',
        lastName: 'Jenkins',
        phone: '+91 98765 43211',
        position: 'Floor Operations Manager',
        shift: 'EVENING',
        hourlyRate: 850.0,
      },
    },
    {
      email: 'waiter@restaurant.com',
      username: 'waiter',
      password: 'Waiter@123',
      role: 'WAITER',
      staff: {
        employeeId: 'EMP-003',
        firstName: 'Liam',
        lastName: 'Vance',
        phone: '+91 98765 43212',
        position: 'Lead Floor Waiter',
        shift: 'EVENING',
        hourlyRate: 450.0,
      },
    },
    {
      email: 'kitchen@restaurant.com',
      username: 'kitchen',
      password: 'Kitchen@123',
      role: 'KITCHEN',
      staff: {
        employeeId: 'EMP-004',
        firstName: 'Carlos',
        lastName: 'Mendez',
        phone: '+91 98765 43213',
        position: 'Executive Sous Chef & Line Lead',
        shift: 'EVENING',
        hourlyRate: 650.0,
      },
    },
    {
      email: 'cashier@restaurant.com',
      username: 'cashier',
      password: 'Cashier@123',
      role: 'CASHIER',
      staff: {
        employeeId: 'EMP-005',
        firstName: 'Emily',
        lastName: 'Wong',
        phone: '+91 98765 43214',
        position: 'Senior Cashier & Checkout Specialist',
        shift: 'EVENING',
        hourlyRate: 500.0,
      },
    },
  ];

  const staffMap: Record<string, string> = {};

  for (const u of usersData) {
    const passwordHash = await bcrypt.hash(u.password, saltRounds);

    const createdUser = await prisma.user.create({
      data: {
        email: u.email,
        username: u.username,
        passwordHash,
        roleId: roleMap[u.role],
        staff: {
          create: {
            employeeId: u.staff.employeeId,
            firstName: u.staff.firstName,
            lastName: u.staff.lastName,
            phone: u.staff.phone,
            position: u.staff.position,
            shift: u.staff.shift,
            hourlyRate: u.staff.hourlyRate,
            status: 'ACTIVE',
          },
        },
      },
      include: {
        role: true,
        staff: true,
      },
    });

    if (createdUser.staff) {
      staffMap[u.username] = createdUser.staff.id;
    }
  }
  console.log('✅ 5 Staff Accounts seeded.');

  // 5. Seed Restaurant Tables (14 tables)
  const waiterId = staffMap['waiter'];
  const managerId = staffMap['manager'];

  const tablesData = [
    { tableNumber: 1, name: 'T-01 Main', capacity: 2, status: 'OCCUPIED', section: 'MAIN_DINING', shape: 'SQUARE', assignedWaiterId: waiterId, currentGuestCount: 2, occupiedSince: new Date(Date.now() - 45 * 60 * 1000), activeOrderId: 'ORD-1041', posX: 1, posY: 1 },
    { tableNumber: 2, name: 'T-02 Main', capacity: 4, status: 'CLEANING', section: 'MAIN_DINING', shape: 'SQUARE', assignedWaiterId: managerId, currentGuestCount: 0, posX: 2, posY: 1 },
    { tableNumber: 3, name: 'T-03 Main', capacity: 4, status: 'AVAILABLE', section: 'MAIN_DINING', shape: 'SQUARE', assignedWaiterId: waiterId, currentGuestCount: 0, posX: 3, posY: 1 },
    { tableNumber: 4, name: 'T-04 Booth', capacity: 6, status: 'OCCUPIED', section: 'MAIN_DINING', shape: 'RECTANGLE', assignedWaiterId: waiterId, currentGuestCount: 5, occupiedSince: new Date(Date.now() - 12 * 60 * 1000), activeOrderId: 'ORD-1049', posX: 1, posY: 2 },
    { tableNumber: 5, name: 'P-01 Terrace', capacity: 2, status: 'RESERVED', section: 'PATIO', shape: 'ROUND', assignedWaiterId: managerId, currentGuestCount: 0, reservationNotes: 'Anniversary celebration at 8:30 PM (Window view requested)', posX: 2, posY: 2 },
    { tableNumber: 6, name: 'P-02 Terrace', capacity: 2, status: 'AVAILABLE', section: 'PATIO', shape: 'ROUND', assignedWaiterId: waiterId, currentGuestCount: 0, posX: 3, posY: 2 },
    { tableNumber: 7, name: 'P-03 Garden', capacity: 4, status: 'OCCUPIED', section: 'PATIO', shape: 'RECTANGLE', assignedWaiterId: waiterId, currentGuestCount: 4, occupiedSince: new Date(Date.now() - 35 * 60 * 1000), activeOrderId: 'ORD-1047', posX: 1, posY: 3 },
    { tableNumber: 8, name: 'VIP-A Salon', capacity: 8, status: 'OCCUPIED', section: 'VIP_LOUNGE', shape: 'RECTANGLE', assignedWaiterId: managerId, currentGuestCount: 7, occupiedSince: new Date(Date.now() - 50 * 60 * 1000), activeOrderId: 'ORD-1043', reservationNotes: 'Executive board dinner • Wine pairing menu', posX: 2, posY: 3 },
    { tableNumber: 9, name: 'VIP-B Salon', capacity: 4, status: 'AVAILABLE', section: 'VIP_LOUNGE', shape: 'ROUND', assignedWaiterId: managerId, currentGuestCount: 0, posX: 3, posY: 3 },
    { tableNumber: 10, name: 'B-01 High Top', capacity: 2, status: 'OCCUPIED', section: 'BAR', shape: 'ROUND', assignedWaiterId: waiterId, currentGuestCount: 2, occupiedSince: new Date(Date.now() - 20 * 60 * 1000), activeOrderId: 'ORD-1042', posX: 1, posY: 4 },
    { tableNumber: 11, name: 'B-02 High Top', capacity: 4, status: 'RESERVED', section: 'BAR', shape: 'ROUND', assignedWaiterId: waiterId, currentGuestCount: 0, reservationNotes: 'Craft cocktail tasting reserved for 9:00 PM', posX: 2, posY: 4 },
    { tableNumber: 12, name: 'T-12 Main', capacity: 6, status: 'OCCUPIED', section: 'MAIN_DINING', shape: 'RECTANGLE', assignedWaiterId: managerId, currentGuestCount: 4, occupiedSince: new Date(Date.now() - 28 * 60 * 1000), activeOrderId: 'ORD-1048', posX: 3, posY: 4 },
    { tableNumber: 13, name: 'T-13 Main', capacity: 4, status: 'AVAILABLE', section: 'MAIN_DINING', shape: 'SQUARE', assignedWaiterId: waiterId, currentGuestCount: 0, posX: 4, posY: 1 },
    { tableNumber: 14, name: 'T-14 Main', capacity: 2, status: 'AVAILABLE', section: 'MAIN_DINING', shape: 'SQUARE', assignedWaiterId: waiterId, currentGuestCount: 0, posX: 4, posY: 2 },
  ];

  for (const t of tablesData) {
    await prisma.restaurantTable.create({ data: t });
  }
  console.log('✅ 14 Dining Tables seeded.');

  // 6. Seed Food Categories
  const categoriesData = [
    {
      name: 'Starters & Small Plates',
      slug: 'starters',
      description: 'Artisanal appetizers, clay-oven skewers, and shareable crisp plates',
      icon: 'sparkles',
      displayOrder: 1,
    },
    {
      name: 'Main Course Specialties',
      slug: 'mains',
      description: 'Slow-simmered rich curries, heritage roasts, and fragrant royal dum biryanis',
      icon: 'utensils',
      displayOrder: 2,
    },
    {
      name: 'Wood-fired Pizzas & Pastas',
      slug: 'pizzas-pastas',
      description: 'Hand-stretched sourdough pizzas and bronze-die extruded fresh pastas',
      icon: 'pizza',
      displayOrder: 3,
    },
    {
      name: 'Artisanal Desserts',
      slug: 'desserts',
      description: 'French patisserie delicacies, gourmet gelato, and Indian royal confections',
      icon: 'cake',
      displayOrder: 4,
    },
    {
      name: 'Beverages & Mocktails',
      slug: 'beverages',
      description: 'Botanical zero-proof spritzes, cold-pressed elixirs, and single-origin brews',
      icon: 'glass',
      displayOrder: 5,
    },
  ];

  const categoryMap: Record<string, string> = {};
  for (const c of categoriesData) {
    const category = await prisma.category.create({ data: c });
    categoryMap[category.slug] = category.id;
  }
  console.log('✅ 5 Food Categories seeded.');

  // 7. Seed Menu Items with INR prices, veg/non-veg flags, prep times & high-res images
  const menuItemsData = [
    // --- Starters ---
    {
      name: 'Truffle Mushroom Galouti',
      description: 'Melt-in-mouth smoked portobello kebabs infused with winter black truffle oil, green cardamom, served over mini saffron warqi parathas.',
      price: 495.0,
      categoryId: categoryMap['starters'],
      isVeg: true,
      isVegan: false,
      isGlutenFree: false,
      isSpicy: false,
      prepTimeMinutes: 14,
      isAvailable: true,
      imageUrl: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80',
      calories: 320,
      allergens: 'Dairy, Gluten',
    },
    {
      name: 'Bhatti Murgh Tikka',
      description: 'Char-grilled chicken thigh pieces marinated in freshly crushed coriander seeds, degi mirch, yellow chili, and aged hung curd.',
      price: 580.0,
      categoryId: categoryMap['starters'],
      isVeg: false,
      isVegan: false,
      isGlutenFree: true,
      isSpicy: true,
      prepTimeMinutes: 18,
      isAvailable: true,
      imageUrl: 'https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?auto=format&fit=crop&w=600&q=80',
      calories: 410,
      allergens: 'Dairy',
    },
    {
      name: 'Crispy Lotus Stem Honey Chilli',
      description: 'Wok-tossed lotus root crisps glazed in organic Kashmiri wild honey, toasted sesame seeds, scallions, and bird eye chilies.',
      price: 425.0,
      categoryId: categoryMap['starters'],
      isVeg: true,
      isVegan: true,
      isGlutenFree: true,
      isSpicy: true,
      prepTimeMinutes: 12,
      isAvailable: true,
      imageUrl: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=600&q=80',
      calories: 280,
      allergens: 'Sesame',
    },
    {
      name: 'Tandoori Jumbo Tiger Prawns',
      description: 'Succulent bay-caught jumbo prawns marinated in yellow mustard paste, carom seeds, cold-pressed mustard oil, and charred in clay tandoor.',
      price: 895.0,
      categoryId: categoryMap['starters'],
      isVeg: false,
      isVegan: false,
      isGlutenFree: true,
      isSpicy: true,
      prepTimeMinutes: 16,
      isAvailable: true,
      imageUrl: 'https://images.unsplash.com/photo-1559737558-245cb343997c?auto=format&fit=crop&w=600&q=80',
      calories: 340,
      allergens: 'Shellfish, Mustard',
    },

    // --- Mains ---
    {
      name: 'Smoked Butter Chicken',
      description: 'Hand-pulled tandoori roasted chicken steeped in a velvet, slow-cooked vine tomato makhani enriched with white butter and aromatic dried fenugreek.',
      price: 695.0,
      categoryId: categoryMap['mains'],
      isVeg: false,
      isVegan: false,
      isGlutenFree: true,
      isSpicy: false,
      prepTimeMinutes: 20,
      isAvailable: true,
      imageUrl: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=600&q=80',
      calories: 580,
      allergens: 'Dairy, Cashew Nuts',
    },
    {
      name: 'Dal Aura 24-Hour Signature',
      description: 'Our iconic slow-cooked urad lentils simmered overnight over smoldering coal embers with vine-ripened tomatoes and freshly churned cultured butter.',
      price: 480.0,
      categoryId: categoryMap['mains'],
      isVeg: true,
      isVegan: false,
      isGlutenFree: true,
      isSpicy: false,
      prepTimeMinutes: 12,
      isAvailable: true,
      imageUrl: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80',
      calories: 390,
      allergens: 'Dairy',
    },
    {
      name: 'Dum Nalli Gosht Biryani',
      description: 'Aged long-grain Dehradun basmati rice and slow-braised Australian lamb shanks layered with saffron, kewra water, and sealed under a whole wheat puff crust.',
      price: 840.0,
      categoryId: categoryMap['mains'],
      isVeg: false,
      isVegan: false,
      isGlutenFree: false,
      isSpicy: true,
      prepTimeMinutes: 24,
      isAvailable: true,
      imageUrl: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80',
      calories: 720,
      allergens: 'Dairy, Gluten',
    },
    {
      name: 'Paneer Kadhai Peshawari',
      description: 'Fresh organic malai paneer tossed in an iron wok with hand-pounded coriander seeds, roasted bell peppers, and slow-caramelized onion gravy.',
      price: 560.0,
      categoryId: categoryMap['mains'],
      isVeg: true,
      isVegan: false,
      isGlutenFree: true,
      isSpicy: true,
      prepTimeMinutes: 16,
      isAvailable: true,
      imageUrl: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=600&q=80',
      calories: 490,
      allergens: 'Dairy',
    },

    // --- Pizzas & Pastas ---
    {
      name: 'Wood-fired Burrata Margherita',
      description: 'San Marzano D.O.P. tomato reduction, artisanal whole fresh burrata cheese, torn Italian sweet basil leaves, and 100% extra virgin cold-pressed olive oil.',
      price: 640.0,
      categoryId: categoryMap['pizzas-pastas'],
      isVeg: true,
      isVegan: false,
      isGlutenFree: false,
      isSpicy: false,
      prepTimeMinutes: 14,
      isAvailable: true,
      imageUrl: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=600&q=80',
      calories: 610,
      allergens: 'Dairy, Gluten',
    },
    {
      name: 'Pepperoni & Hot Honey Pizza',
      description: 'Spiced artisanal pork pepperoni cured in natural casing, buffalo mozzarella, roasted tomato sugo, and hot habanero-infused organic honey drizzle.',
      price: 780.0,
      categoryId: categoryMap['pizzas-pastas'],
      isVeg: false,
      isVegan: false,
      isGlutenFree: false,
      isSpicy: true,
      prepTimeMinutes: 15,
      isAvailable: true,
      imageUrl: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=600&q=80',
      calories: 740,
      allergens: 'Dairy, Gluten',
    },
    {
      name: 'Wild Mushroom Truffle Tagliatelle',
      description: 'Hand-rolled egg pasta ribbon tossed in French morel emulsion, porcini mushroom dust, cultured black truffle butter, and 24-month aged Parmigiano Reggiano.',
      price: 720.0,
      categoryId: categoryMap['pizzas-pastas'],
      isVeg: true,
      isVegan: false,
      isGlutenFree: false,
      isSpicy: false,
      prepTimeMinutes: 18,
      isAvailable: true,
      imageUrl: 'https://images.unsplash.com/photo-1621996346565-e3d5d6281035?auto=format&fit=crop&w=600&q=80',
      calories: 560,
      allergens: 'Dairy, Gluten, Egg',
    },

    // --- Beverages ---
    {
      name: 'Blood Orange & Rosemary Spritz',
      description: 'Cold-pressed Sicilian blood orange reduction, torched organic rosemary sprig, sparkling elderflower tonic, and aromatic botanical bitters.',
      price: 295.0,
      categoryId: categoryMap['beverages'],
      isVeg: true,
      isVegan: true,
      isGlutenFree: true,
      isSpicy: false,
      prepTimeMinutes: 6,
      isAvailable: true,
      imageUrl: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=600&q=80',
      calories: 120,
    },
    {
      name: 'Smoked Kokum Margarita (Zero Proof)',
      description: 'Wild Konkan kokum berry extraction, roasted cumin spice essence, freshly squeezed Persian lime juice, and pink Himalayan sea salt rim.',
      price: 325.0,
      categoryId: categoryMap['beverages'],
      isVeg: true,
      isVegan: true,
      isGlutenFree: true,
      isSpicy: false,
      prepTimeMinutes: 7,
      isAvailable: true,
      imageUrl: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=600&q=80',
      calories: 140,
    },

    // --- Desserts ---
    {
      name: 'Valrhona Dark Chocolate Fondant',
      description: 'Warm French 70% Guanaja molten chocolate center cake, gold dust, paired with double Madagascar vanilla bean churned gelato.',
      price: 440.0,
      categoryId: categoryMap['desserts'],
      isVeg: true,
      isVegan: false,
      isGlutenFree: false,
      isSpicy: false,
      prepTimeMinutes: 14,
      isAvailable: true,
      imageUrl: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=600&q=80',
      calories: 460,
      allergens: 'Dairy, Gluten, Egg',
    },
    {
      name: 'Saffron Pistachio Tres Leches',
      description: 'Featherlight sponge cake steeped in three saffron-infused condensed milks, finished with whipped mascarpone cream and Iranian slivered pistachios.',
      price: 395.0,
      categoryId: categoryMap['desserts'],
      isVeg: true,
      isVegan: false,
      isGlutenFree: false,
      isSpicy: false,
      prepTimeMinutes: 10,
      isAvailable: true,
      imageUrl: 'https://images.unsplash.com/photo-1587314168485-3236d6710814?auto=format&fit=crop&w=600&q=80',
      calories: 380,
      allergens: 'Dairy, Nuts, Gluten',
    },
  ];

  for (const item of menuItemsData) {
    await prisma.menuItem.create({ data: item });
  }

  console.log(`✅ ${menuItemsData.length} Gourmet Menu Items seeded with INR prices!`);
  console.log('✨ Version 4 database seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
