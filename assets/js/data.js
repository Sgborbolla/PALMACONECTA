/**
 * PalmaConecta - Datos semilla y catálogo (modelo frontend)
 * Pendiente #7: modelo de datos para usuarios, negocios, publicaciones,
 * categorías, subcategorías, ubicaciones y medios.
 */
(function () {
  'use strict';

  var CATEGORIES = [
    { id: 'comercio-tiendas', icon: '🏪', color: 'cat-business', name: { es: 'Comercio y tiendas', en: 'Commerce and shops' }, subcategories: [
      { id: 'bodegas', name: { es: 'Bodegas y mercados', en: 'Grocery stores and markets' } },
      { id: 'ropa-calzado', name: { es: 'Ropa y calzado', en: 'Clothing and footwear' } },
      { id: 'electrodomesticos', name: { es: 'Electrodomésticos y electrónica', en: 'Appliances and electronics' } },
      { id: 'ferreteria', name: { es: 'Ferreterías y construcción', en: 'Hardware and construction' } },
      { id: 'muebles', name: { es: 'Muebles y decoración', en: 'Furniture and decor' } },
      { id: 'otros-comercio', name: { es: 'Otros comercios', en: 'Other shops' } }
    ]},
    { id: 'gastronomia-alimentacion', icon: '🍽️', color: 'cat-buy', name: { es: 'Gastronomía y alimentación', en: 'Food and dining' }, subcategories: [
      { id: 'restaurantes', name: { es: 'Restaurantes y cafeterías', en: 'Restaurants and cafes' } },
      { id: 'panaderias', name: { es: 'Panaderías y dulcerías', en: 'Bakeries and sweets' } },
      { id: 'comida-rapida', name: { es: 'Comida rápida y entrega', en: 'Fast food and delivery' } },
      { id: 'elaboracion', name: { es: 'Elaboración y catering', en: 'Food production and catering' } }
    ]},
    { id: 'agricultura-ganaderia-pesca', icon: '🌾', color: 'cat-services', name: { es: 'Agricultura, ganadería y pesca', en: 'Agriculture, livestock, and fishing' }, subcategories: [
      { id: 'agricola', name: { es: 'Producción agrícola', en: 'Agricultural production' } },
      { id: 'ganaderia', name: { es: 'Ganadería y avicultura', en: 'Livestock and poultry' } },
      { id: 'pesca', name: { es: 'Pesca y acuicultura', en: 'Fishing and aquaculture' } },
      { id: 'insumos-agro', name: { es: 'Insumos y maquinaria', en: 'Supplies and machinery' } }
    ]},
    { id: 'industria-fabricacion-produccion', icon: '🏭', color: 'cat-jobs', name: { es: 'Industria, fabricación y producción', en: 'Industry, manufacturing, and production' }, subcategories: [
      { id: 'alimentaria', name: { es: 'Industria alimentaria', en: 'Food industry' } },
      { id: 'confecciones', name: { es: 'Confecciones y calzado', en: 'Garments and footwear' } },
      { id: 'carpinteria', name: { es: 'Carpintería y muebles', en: 'Carpentry and furniture' } },
      { id: 'metalurgia', name: { es: 'Metalurgia y soldadura', en: 'Metalwork and welding' } }
    ]},
    { id: 'construccion-instalaciones', icon: '🏗️', color: 'cat-properties', name: { es: 'Construcción e instalaciones', en: 'Construction and installations' }, subcategories: [
      { id: 'albanileria', name: { es: 'Albañilería y construcción', en: 'Masonry and construction' } },
      { id: 'electricidad-plomeria', name: { es: 'Electricidad y plomería', en: 'Electrical and plumbing' } },
      { id: 'pintura-techos', name: { es: 'Pintura, techos y acabados', en: 'Painting, roofing, and finishes' } },
      { id: 'climatizacion', name: { es: 'Climatización y diseño', en: 'HVAC and design' } }
    ]},
    { id: 'automotores-transporte', icon: '🚗', color: 'cat-wanted', name: { es: 'Automotores y transporte', en: 'Automotive and transport' }, subcategories: [
      { id: 'mecanica', name: { es: 'Mecánica y reparación', en: 'Mechanics and repair' } },
      { id: 'lavado-neumaticos', name: { es: 'Lavado y neumáticos', en: 'Car wash and tires' } },
      { id: 'transporte-pasajeros', name: { es: 'Transporte de pasajeros', en: 'Passenger transport' } },
      { id: 'mensajeria', name: { es: 'Mensajería y mudanzas', en: 'Courier and moving' } }
    ]},
    { id: 'turismo-alojamiento', icon: '🏨', color: 'cat-buy', name: { es: 'Turismo y alojamiento', en: 'Tourism and accommodation' }, subcategories: [
      { id: 'hostales', name: { es: 'Hostales y casas particulares', en: 'Hostels and guest houses' } },
      { id: 'agencias', name: { es: 'Agencias y guías', en: 'Agencies and guides' } },
      { id: 'excursiones', name: { es: 'Excursiones y recreación', en: 'Excursions and recreation' } }
    ]},
    { id: 'belleza-cuidado-personal', icon: '💇', color: 'cat-business', name: { es: 'Belleza y cuidado personal', en: 'Beauty and personal care' }, subcategories: [
      { id: 'barberias', name: { es: 'Barberías y peluquerías', en: 'Barbershops and salons' } },
      { id: 'unas-maquillaje', name: { es: 'Manicura y maquillaje', en: 'Nails and makeup' } },
      { id: 'bienestar', name: { es: 'Masajes y bienestar', en: 'Massage and wellness' } }
    ]},
    { id: 'servicios-domesticos-reparaciones', icon: '🔧', color: 'cat-services', name: { es: 'Servicios domésticos y reparaciones', en: 'Household services and repairs' }, subcategories: [
      { id: 'electrodomesticos-rep', name: { es: 'Reparación de electrodomésticos', en: 'Appliance repair' } },
      { id: 'celulares-pc', name: { es: 'Teléfonos y computadoras', en: 'Phones and computers' } },
      { id: 'limpieza', name: { es: 'Limpieza y mantenimiento', en: 'Cleaning and maintenance' } }
    ]},
    { id: 'tecnologia-servicios-digitales', icon: '💻', color: 'cat-wanted', name: { es: 'Tecnología y servicios digitales', en: 'Technology and digital services' }, subcategories: [
      { id: 'software', name: { es: 'Software y aplicaciones', en: 'Software and apps' } },
      { id: 'diseno-web', name: { es: 'Diseño y desarrollo web', en: 'Web design and development' } },
      { id: 'soporte-redes', name: { es: 'Soporte técnico y redes', en: 'Technical support and networks' } }
    ]},
    { id: 'marketing-publicidad-comunicacion', icon: '📣', color: 'cat-jobs', name: { es: 'Marketing, publicidad y comunicación', en: 'Marketing, advertising, and communication' }, subcategories: [
      { id: 'redes-sociales', name: { es: 'Redes sociales y contenido', en: 'Social media and content' } },
      { id: 'diseno-grafico', name: { es: 'Diseño gráfico y branding', en: 'Graphic design and branding' } },
      { id: 'foto-video', name: { es: 'Fotografía y video', en: 'Photography and video' } }
    ]},
    { id: 'servicios-profesionales-tecnicos', icon: '📋', color: 'cat-properties', name: { es: 'Servicios profesionales y técnicos', en: 'Professional and technical services' }, subcategories: [
      { id: 'contabilidad', name: { es: 'Contabilidad y consultoría', en: 'Accounting and consulting' } },
      { id: 'arquitectura', name: { es: 'Arquitectura e ingeniería', en: 'Architecture and engineering' } },
      { id: 'traduccion', name: { es: 'Traducción y asesoría', en: 'Translation and advisory' } }
    ]},
    { id: 'inmobiliarias-alquileres', icon: '🏘️', color: 'cat-buy', name: { es: 'Inmobiliarias y alquileres', en: 'Real estate and rentals' }, subcategories: [
      { id: 'venta-viviendas', name: { es: 'Venta de viviendas', en: 'Home sales' } },
      { id: 'alquiler-viviendas', name: { es: 'Alquiler de viviendas', en: 'Home rentals' } },
      { id: 'locales-terrenos', name: { es: 'Locales y terrenos', en: 'Commercial spaces and land' } }
    ]},
    { id: 'cultura-arte-entretenimiento', icon: '🎭', color: 'cat-business', name: { es: 'Cultura, arte y entretenimiento', en: 'Culture, art, and entertainment' }, subcategories: [
      { id: 'musica', name: { es: 'Música y agrupaciones', en: 'Music and groups' } },
      { id: 'eventos', name: { es: 'Eventos y celebraciones', en: 'Events and celebrations' } },
      { id: 'artesania', name: { es: 'Artesanía y arte', en: 'Crafts and art' } }
    ]},
    { id: 'deportes-recreacion', icon: '⚽', color: 'cat-services', name: { es: 'Deportes y recreación', en: 'Sports and recreation' }, subcategories: [
      { id: 'gimnasios', name: { es: 'Gimnasios y entrenamiento', en: 'Gyms and training' } },
      { id: 'academias', name: { es: 'Academias y baile', en: 'Academies and dance' } },
      { id: 'recreacion', name: { es: 'Actividades recreativas', en: 'Recreational activities' } }
    ]},
    { id: 'servicios-veterinarios-animales', icon: '🐾', color: 'cat-jobs', name: { es: 'Servicios veterinarios y animales', en: 'Veterinary and animal services' }, subcategories: [
      { id: 'veterinaria', name: { es: 'Atención veterinaria', en: 'Veterinary care' } },
      { id: 'mascotas', name: { es: 'Cuidado y productos para mascotas', en: 'Pet care and products' } }
    ]},
    { id: 'servicios-ambientales-otros', icon: '♻️', color: 'cat-wanted', name: { es: 'Servicios ambientales y otros', en: 'Environmental and other services' }, subcategories: [
      { id: 'reciclaje', name: { es: 'Reciclaje y residuos', en: 'Recycling and waste' } },
      { id: 'jardineria', name: { es: 'Jardinería y áreas verdes', en: 'Gardening and green areas' } },
      { id: 'renovables', name: { es: 'Energías renovables', en: 'Renewable energy' } }
    ]},
    { id: 'otras-actividades-autorizadas', icon: '📌', color: 'cat-properties', name: { es: 'Otras actividades comerciales autorizadas', en: 'Other authorized business activities' }, subcategories: [
      { id: 'otros', name: { es: 'Otras actividades', en: 'Other activities' } }
    ]}
  ];

  var LOCATIONS = [
    { id: 'palma-soriano', name: { es: 'Palma Soriano', en: 'Palma Soriano' }, default: true }
  ];

  var PUBLICATION_STATUSES = ['active', 'paused', 'sold', 'deleted'];

  // Seed de ejemplo para que el marketplace tenga datos reales navegables
  var SEED_BUSINESSES = [
    {
      id: 'biz-001',
      ownerUserId: 'user-demo-1',
      name: 'Taller El Rápido',
      description: { es: 'Mecánica automotriz, electricidad y mantenimiento general en Palma Soriano.', en: 'Automotive mechanics, electrical work, and general maintenance in Palma Soriano.' },
      logo: '',
      phone: '+53 5 5551001',
      whatsapp: '+5355551001',
      locationId: 'palma-soriano',
      categoryIds: ['automotores-transporte'],
      subcategoryIds: ['mecanica'],
      entityType: 'tcp',
      verified: false
    },
    {
      id: 'biz-002',
      ownerUserId: 'user-demo-2',
      name: 'Café La Palma',
      description: { es: 'Cafetería y dulcería con entregas en la ciudad.', en: 'Cafe and pastry shop with city deliveries.' },
      logo: '',
      phone: '+53 5 5551002',
      whatsapp: '+5355551002',
      locationId: 'palma-soriano',
      categoryIds: ['gastronomia-alimentacion'],
      subcategoryIds: ['restaurantes', 'panaderias'],
      entityType: 'mipyme-privada',
      verified: false
    }
  ];

  var SEED_PUBLICATIONS = [
    {
      id: 'pub-001',
      businessId: 'biz-001',
      ownerUserId: 'user-demo-1',
      title: { es: 'Cambio de aceite y filtro', en: 'Oil and filter change' },
      description: { es: 'Servicio rápido de cambio de aceite y filtro para autos y motos. Contacto directo.', en: 'Quick oil and filter service for cars and motorcycles. Direct contact.' },
      price: { amount: 1500, currency: 'CUP', label: { es: '1500 CUP', en: '1500 CUP' } },
      categoryIds: ['automotores-transporte'],
      subcategoryIds: ['mecanica'],
      locationId: 'palma-soriano',
      images: [],
      status: 'active',
      type: 'service',
      contact: { phone: '+53 5 5551001', whatsapp: '+5355551001' },
      createdAt: '2026-06-01T10:00:00Z'
    },
    {
      id: 'pub-002',
      businessId: 'biz-002',
      ownerUserId: 'user-demo-2',
      title: { es: 'Caja de dulces variados', en: 'Assorted sweets box' },
      description: { es: 'Dulces artesanales para cumpleaños y eventos. Encargos por teléfono o WhatsApp.', en: 'Handmade sweets for birthdays and events. Order by phone or WhatsApp.' },
      price: { amount: 2500, currency: 'CUP', label: { es: '2500 CUP', en: '2500 CUP' } },
      categoryIds: ['gastronomia-alimentacion'],
      subcategoryIds: ['panaderias'],
      locationId: 'palma-soriano',
      images: [],
      status: 'active',
      type: 'product',
      contact: { phone: '+53 5 5551002', whatsapp: '+5355551002' },
      createdAt: '2026-06-02T12:00:00Z'
    },
    {
      id: 'pub-003',
      businessId: null,
      ownerUserId: 'user-demo-3',
      title: { es: 'Busco bicicleta de uso', en: 'Looking for a used bicycle' },
      description: { es: 'Busco bicicleta en buen estado. Contactar por WhatsApp.', en: 'Looking for a bicycle in good condition. Contact via WhatsApp.' },
      price: { amount: null, currency: 'CUP', label: { es: 'A convenir', en: 'Negotiable' } },
      categoryIds: ['automotores-transporte'],
      subcategoryIds: ['mecanica'],
      locationId: 'palma-soriano',
      images: [],
      status: 'active',
      type: 'wanted',
      contact: { phone: '', whatsapp: '+5355551003' },
      createdAt: '2026-06-03T09:00:00Z'
    }
  ];

  window.PC_DATA = {
    CATEGORIES: CATEGORIES,
    LOCATIONS: LOCATIONS,
    PUBLICATION_STATUSES: PUBLICATION_STATUSES,
    SEED_BUSINESSES: SEED_BUSINESSES,
    SEED_PUBLICATIONS: SEED_PUBLICATIONS
  };
})();
