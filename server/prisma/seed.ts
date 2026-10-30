import path from 'node:path';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

dotenv.config({ path: path.resolve(process.cwd(), 'server/.env') });
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const prisma = new PrismaClient();

if (process.env.NODE_ENV === 'production') {
  console.warn('El seed de desarrollo está deshabilitado en producción.');
  process.exit(0);
}

function requireSeedPassword(key: string): string {
  const value = process.env[key]?.trim();
  if (!value || value.length < 12) {
    throw new Error(
      `Falta la variable ${key} en server/.env. Define una contraseña temporal segura de al menos 12 caracteres antes de ejecutar el seed de desarrollo.`,
    );
  }
  return value;
}

const configuredAdminEmail = (process.env.SEED_ADMIN_EMAIL || 'admin123@gmail.com').trim().toLowerCase();
const adminEmailCandidates = Array.from(new Set(['admin123@gmail.com', configuredAdminEmail]));
const adminPassword = process.env.SEED_ADMIN_PASSWORD?.trim() || 'admin12345';

const demoUsers = [
  {
    email: (process.env.SEED_EDITOR_EMAIL || 'editor@yupper.local').trim().toLowerCase(),
    firstName: 'Editor',
    lastName: 'Demo',
    role: 'EDITOR',
    password: requireSeedPassword('SEED_EDITOR_PASSWORD'),
  },
  {
    email: (process.env.SEED_CUSTOMER_EMAIL || 'customer@yupper.local').trim().toLowerCase(),
    firstName: 'Cliente',
    lastName: 'Demo',
    role: 'CUSTOMER',
    password: requireSeedPassword('SEED_CUSTOMER_PASSWORD'),
  },
  {
    email: (process.env.SEED_DRIVER_EMAIL || 'driver@yupper.local').trim().toLowerCase(),
    firstName: 'Conductor',
    lastName: 'Demo',
    role: 'DRIVER',
    password: requireSeedPassword('SEED_DRIVER_PASSWORD'),
  },
  {
    email: (process.env.SEED_MERCHANT_EMAIL || 'merchant@yupper.local').trim().toLowerCase(),
    firstName: 'Comercio',
    lastName: 'Demo',
    role: 'MERCHANT',
    password: requireSeedPassword('SEED_MERCHANT_PASSWORD'),
  },
] as const;

async function ensureKnownUser({
  email,
  firstName,
  lastName,
  role,
  password,
}: {
  email: string;
  firstName: string;
  lastName: string;
  role: 'ADMIN' | 'EDITOR' | 'CUSTOMER' | 'DRIVER' | 'MERCHANT';
  password: string;
}) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    if (
      existing.role !== role ||
      existing.status !== 'ACTIVE' ||
      existing.firstName !== firstName ||
      existing.lastName !== lastName
    ) {
      return prisma.user.update({
        where: { id: existing.id },
        data: {
          role,
          status: 'ACTIVE',
          firstName,
          lastName,
        },
      });
    }
    return existing;
  }

  return prisma.user.create({
    data: {
      email,
      passwordHash: await bcrypt.hash(password, 12),
      firstName,
      lastName,
      role,
      status: 'ACTIVE',
    },
  });
}

async function main() {
  console.log('Sembrando datos de YUPPER (solo desarrollo)...');

  const existingAdmin = await prisma.user.findFirst({
    where: { OR: adminEmailCandidates.map((email) => ({ email })) },
  });
  const admin = await ensureKnownUser({
    email: existingAdmin?.email ?? configuredAdminEmail,
    firstName: 'Administrador',
    lastName: 'YUPPER',
    role: 'ADMIN',
    password: adminPassword,
  });

  const users: Record<string, string> = { admin: admin.id };
  for (const item of demoUsers) {
    const user = await ensureKnownUser({
      email: item.email,
      firstName: item.firstName,
      lastName: item.lastName,
      role: item.role,
      password: item.password,
    });
    users[item.email] = user.id;
  }

  const categories = await Promise.all(
    [
      { name: 'Restaurantes', slug: 'restaurantes', icon: 'utensils', description: 'Comida y bebidas.' },
      { name: 'Mercados', slug: 'mercados', icon: 'shopping-basket', description: 'Compras del día.' },
      { name: 'Farmacias', slug: 'farmacias', icon: 'cross', description: 'Salud y cuidado.' },
      { name: 'Servicios', slug: 'servicios', icon: 'wrench', description: 'Servicios para el hogar.' },
      { name: 'Movilidad', slug: 'movilidad', icon: 'car', description: 'Traslados y entregas.' },
    ].map((category) =>
      prisma.category.upsert({
        where: { slug: category.slug },
        update: { name: category.name, icon: category.icon, description: category.description, active: true },
        create: { ...category, active: true },
      }),
    ),
  );

  const categoryByName = Object.fromEntries(categories.map((c) => [c.name, c.id]));

  const merchantSeeds = [
    {
      email: 'merchant@yupper.local',
      name: 'Mercado Horizonte (demo)',
      slug: 'mercado-horizonte-demo',
      category: 'Restaurantes',
      description: 'Comercio de demostración con productos de ejemplo. No representa un negocio real.',
      logoUrl: '/assets/brand/icon.png',
      coverUrl: '/assets/images/restaurant.png',
      products: [
        {
          name: 'Bowl de temporada (demo)',
          description: 'Producto de demostración para probar el flujo de solicitudes.',
          price: 8.5,
          imageUrl: '/assets/images/food.png',
          category: 'Restaurantes',
        },
        {
          name: 'Combo de café (demo)',
          description: 'Producto de demostración. Editable desde el panel de comercio.',
          price: 4.75,
          imageUrl: '/assets/images/restaurant.png',
          category: 'Restaurantes',
        },
        {
          name: 'Cesta de mercado (demo)',
          description: 'Producto de demostración del catálogo.',
          price: 15,
          imageUrl: '/assets/images/food.png',
          category: 'Mercados',
        },
      ],
    },
  ];

  for (const seed of merchantSeeds) {
    const ownerId = users[seed.email];
    const merchant = await prisma.merchant.upsert({
      where: { slug: seed.slug },
      update: {
        name: seed.name,
        category: seed.category,
        description: seed.description,
        logoUrl: seed.logoUrl,
        coverUrl: seed.coverUrl,
        status: 'APPROVED',
        isOpen: true,
      },
      create: {
        ownerId,
        name: seed.name,
        slug: seed.slug,
        category: seed.category,
        description: seed.description,
        logoUrl: seed.logoUrl,
        coverUrl: seed.coverUrl,
        status: 'APPROVED',
        isOpen: true,
      },
    });

    await prisma.product.deleteMany({ where: { merchantId: merchant.id } });
    for (const product of seed.products) {
      await prisma.product.create({
        data: {
          merchantId: merchant.id,
          name: product.name,
          description: product.description,
          price: product.price,
          imageUrl: product.imageUrl,
          categoryId: categoryByName[product.category] ?? null,
          available: true,
        },
      });
    }
  }

  const serviceSeeds = [
    {
      name: 'YUPPER Customer',
      slug: 'customer',
      shortDescription: 'Servicios y experiencias para clientes.',
      description:
        'Un espacio para descubrir comercios, explorar productos y gestionar solicitudes desde cualquier dispositivo. YUPPER Customer conecta al cliente con el ecosistema desde una sola cuenta.',
      icon: 'user',
      status: 'ACTIVE',
      sortOrder: 1,
      features: [
        'Exploración de comercios y catálogos',
        'Solicitudes y seguimiento de estado',
        'Notificaciones dentro de la plataforma',
        'Historial y gestión de perfil',
        'Pagos integrados (próximamente)',
        'Seguimiento en mapa (próximamente)',
      ],
    },
    {
      name: 'YUPPER Delivery',
      slug: 'delivery',
      shortDescription: 'Entrega rápida y seguimiento de pedidos.',
      description:
        'Funcionalidad en preparación para gestionas entregas, tiempos de tránsito y seguimiento del pedido desde el origen hasta la entrega final.',
      icon: 'truck',
      status: 'COMING_SOON',
      sortOrder: 2,
      features: [
        'Entregas rápidas',
        'Seguimiento de pedido',
        'Asignación inteligente',
        'Tiempos estimados',
        'Notificaciones del recorrido',
      ],
    },
    {
      name: 'YUPPER Driver',
      slug: 'driver',
      shortDescription: 'Herramientas para conductores y colaboradores.',
      description:
        'Panel de trabajo para conductores con disponibilidad, solicitudes asignadas e historial de actividad. La arquitectura queda preparada para geolocalización y seguimiento en tiempo real.',
      icon: 'car',
      status: 'ACTIVE',
      sortOrder: 3,
      features: [
        'Estado de disponibilidad',
        'Solicitudes disponibles y asignadas',
        'Actualización del estado del servicio',
        'Historial de actividad',
        'Geolocalización en tiempo real (próximamente)',
        'Navegación con mapas (próximamente)',
      ],
    },
    {
      name: 'YUPPER Service',
      slug: 'service',
      shortDescription: 'Servicios profesionales y de asistencia.',
      description:
        'Funcionalidad en preparación para ofrecer servicios especializados, reservas y atención directa con profesionales certificados.',
      icon: 'sparkles',
      status: 'COMING_SOON',
      sortOrder: 4,
      features: [
        'Reservas de servicio',
        'Profesionales verificados',
        'Agenda disponible',
        'Confirmación inmediata',
      ],
    },
    {
      name: 'YUPPER Merchant',
      slug: 'merchant',
      shortDescription: 'Soluciones digitales para negocios y comercios.',
      description:
        'Herramientas administrativas para gestionar el negocio, publicar productos, organizar categorías y atender solicitudes. Incluye un panel de comercio conectado a la base de datos.',
      icon: 'store',
      status: 'ACTIVE',
      sortOrder: 5,
      features: [
        'Perfil del comercio',
        'Gestión de productos y disponibilidad',
        'Categorías e imágenes',
        'Solicitudes recibidas en tiempo real',
        'Reportes avanzados (próximamente)',
        'Pagos y liquidaciones (próximamente)',
      ],
    },
  ];

  for (const service of serviceSeeds) {
    await prisma.service.upsert({
      where: { slug: service.slug },
      update: {
        ...service,
        features: JSON.stringify(service.features),
      },
      create: { ...service, features: JSON.stringify(service.features) },
    });
  }

  const daysAgo = (days: number) => new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  const newsSeeds = [
    {
      title: 'YUPPER Web inicia su primera etapa',
      slug: 'yupper-web-primera-etapa',
      excerpt:
        'La plataforma web abre una base funcional con autenticación, paneles por perfil y gestión de comercios.',
      body:
        'YUPPER Web comienza con una base funcional: registro e inicio de sesión, paneles para clientes, conductores, comercios y administración, además de un catálogo conectado a la base de datos.\n\nEsta etapa prioriza la estructura, la seguridad y la experiencia de uso. Las integraciones externas se incorporarán de forma progresiva y se identificarán claramente como próximas funciones.',
      category: 'Actualizaciones',
      status: 'PUBLISHED',
      publishedAt: daysAgo(2),
    },
    {
      title: 'Buenas prácticas de seguridad en tu cuenta',
      slug: 'buenas-practicas-seguridad-cuenta',
      excerpt:
        'Contraseñas cifradas, sesiones protegidas y control de acceso por roles forman parte de la base de YUPPER Web.',
      body:
        'YUPPER Web aplica cifrado de contraseñas, sesiones mediante cookies httpOnly, validación del lado del servidor y límites de intentos de autenticación.\n\nRecomendamos usar una contraseña única y no compartir tus credenciales. La verificación en dos pasos se encuentra en preparación.',
      category: 'Seguridad',
      status: 'PUBLISHED',
      publishedAt: daysAgo(5),
    },
    {
      title: 'Paneles de comercio y conductor disponibles',
      slug: 'paneles-comercio-conductor-disponibles',
      excerpt:
        'Los comercios ya pueden gestionar productos y los conductores administrar su disponibilidad y solicitudes.',
      body:
        'El panel de comercio permite crear, editar y eliminar productos, organizar categorías y responder solicitudes. El panel de conductor incorpora disponibilidad, asignación de solicitudes e historial.\n\nLas funciones de mapas, geolocalización y pagos permanecen preparadas para futuras etapas.',
      category: 'Plataforma',
      status: 'PUBLISHED',
      publishedAt: daysAgo(9),
    },
    {
      title: 'Próximamente: seguimiento en tiempo real',
      slug: 'proximamente-seguimiento-tiempo-real',
      excerpt:
        'La arquitectura se prepara para incorporar mapas, geolocalización y notificaciones en tiempo real.',
      body:
        'El seguimiento en tiempo real requiere integraciones externas de mapas y geolocalización que aún no están configuradas. La base de datos y los paneles ya contemplan el estado del servicio y la asignación de conductores.\n\nCuando la integración esté disponible se documentarán requisitos y credenciales necesarias.',
      category: 'Próximamente',
      status: 'PUBLISHED',
      publishedAt: daysAgo(14),
    },
  ];

  for (const post of newsSeeds) {
    await prisma.newsPost.upsert({
      where: { slug: post.slug },
      update: {
        title: post.title,
        excerpt: post.excerpt,
        body: post.body,
        category: post.category,
        status: post.status,
        publishedAt: post.publishedAt,
        authorId: admin.id,
      },
      create: { ...post, authorId: admin.id },
    });
  }

  const contentSeeds: Record<string, unknown> = {
    about: {
      title: 'Un ecosistema digital que conecta personas, conductores y comercios.',
      intro:
        'YUPPER reúne servicios, herramientas y experiencias en una sola plataforma. La aplicación móvil y YUPPER Web comparten identidad, cuenta y objetivo: simplificar la conexión entre quienes necesitan un servicio y quienes lo ofrecen.',
      note: 'Texto base editable desde el panel administrativo.',
      pendingApproval: false,
    },
    mission: {
      title: 'Misión',
      text:
        'Impulsar un ecosistema digital accesible que conecte a clientes, conductores y comercios mediante herramientas claras, seguras y adaptadas a su día a día.',
      pendingApproval: true,
      note: 'Contenido propuesto — pendiente de aprobación oficial.',
    },
    vision: {
      title: 'Visión',
      text:
        'Ser una plataforma de referencia por su experiencia integrada, su confianza operativa y su capacidad de crecer junto a las personas y negocios que forman parte de YUPPER.',
      pendingApproval: true,
      note: 'Contenido propuesto — pendiente de aprobación oficial.',
    },
    values: {
      title: 'Valores',
      pendingApproval: true,
      items: [
        { title: 'Confianza', text: 'Protegemos la información y actuamos con transparencia.' },
        { title: 'Cercanía', text: 'Diseñamos experiencias simples, humanas y accesibles.' },
        { title: 'Innovación', text: 'Evolucionamos con tecnología útil y mantenible.' },
        { title: 'Colaboración', text: 'Conectamos personas y negocios para crecer juntos.' },
      ],
      note: 'Contenido propuesto — pendiente de aprobación oficial.',
    },
    whyYupper: {
      title: 'Una experiencia pensada para conectarse',
      items: [
        'Una sola cuenta para acceder a los servicios disponibles.',
        'Experiencia adaptable a computadora, tablet y teléfono.',
        'Roles y permisos separados para clientes, conductores y comercios.',
        'Contenido y catálogos administrados desde la plataforma.',
        'Base técnica preparada para futuras integraciones.',
      ],
      pendingApproval: false,
    },
    download: {
      title: 'Lleva YUPPER contigo',
      compatibility: [
        'Aplicación Android en preparación.',
        'Requisitos mínimos oficiales pendientes de confirmación.',
      ],
      note: 'El enlace de Google Play se configurará mediante variables de entorno cuando esté disponible.',
      pendingApproval: false,
    },
    contact: {
      email: '',
      phone: '',
      address: '',
      social: [],
      note: 'Los canales oficiales de contacto y redes sociales se publicarán cuando la información sea confirmada.',
      pendingApproval: true,
    },
  };

  for (const [key, value] of Object.entries(contentSeeds)) {
    await prisma.siteContent.upsert({
      where: { key },
      update: { value: JSON.stringify(value) },
      create: { key, value: JSON.stringify(value) },
    });
  }

  for (const email of demoUsers.map((u) => u.email)) {
    const userId = users[email];
    const existing = await prisma.notification.count({ where: { userId } });
    if (existing === 0) {
      await prisma.notification.create({
        data: {
          userId,
          title: 'Bienvenido a YUPPER Web',
          body: 'Este es un entorno local de demostración. Los datos de ejemplo están identificados como demo.',
          type: 'SUCCESS',
        },
      });
    }
  }

  await prisma.notification.create({
    data: {
      userId: admin.id,
      title: 'Panel administrativo listo',
      body: 'Revisa usuarios, comercios, contenido y registros de actividad.',
      type: 'INFO',
      link: '/admin',
    },
  });

  console.log('Datos de demostración creados.');
  console.log('Cuentas disponibles en desarrollo (solo correos):');
  console.log(`  ADMIN: ${admin.email}`);
  for (const item of demoUsers) {
    console.log(`  ${item.role}: ${item.email}`);
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
