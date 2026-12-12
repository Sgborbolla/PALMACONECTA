/**
 * Palma Conecta - JavaScript frontend
 * Idioma ES/EN, menú móvil, búsqueda, filtro de tipo de entidad, navegación y utilidades.
 */
(function () {
  'use strict';

  var LANG_KEY = 'palma_lang';
  var DEFAULT_LANG = 'es';
  var SUPPORTED = ['es', 'en'];

  var translations = {
    es: {
      'brand.tagline': 'Todo Palma, en un solo lugar.',
      'brand.s1': 'Publica',
      'brand.s2': 'Encuentra',
      'brand.s3': 'Contacta',
      'brand_slogan': 'Publica · Encuentra · Contacta',
      'nav.home': 'Inicio',
      'nav.categories': 'Categorías',
      'nav.businesses': 'Negocios',
      'nav.jobs': 'Empleo',
      'nav.municipalities': 'Municipios',
      'nav.account': 'Mi cuenta',
      'nav.post': 'Publicar',
      'nav.menuOpen': 'Abrir menú',
      'nav.menuClose': 'Cerrar menú',
      'home': 'Inicio',
      'categories': 'Categorías',
      'municipalities': 'Municipios',
      'businesses': 'Negocios',
      'jobs': 'Empleo',
      'publish': 'Publicar',
      'account': 'Mi Cuenta',
      'services': 'Servicios',
      'properties': 'Inmuebles',
      'wanted': 'Busco',
      'messages': 'Mensajes',
      'profile': 'Perfil',
      'hero.eyebrow': 'Comunidad · Comercio local · Palma Soriano',
      'hero.title.pre': 'Todo Palma,',
      'hero.title.hl': 'en un solo lugar.',
      'hero.subtitle': 'Encuentra productos, negocios, servicios y oportunidades cerca de ti. La plataforma local que conecta a nuestra comunidad.',
      'hero_description': 'Compra, vende, ofrece servicios y encuentra lo que necesitas en Palma Soriano.',
      'hero.searchCta': 'Buscar en Palma',
      'hero.publishCta': 'Publicar ahora',
      'hero.photoPlaceholder': 'Espacio reservado para fotografía real de Palma Soriano',
      'hero.statCategories': 'Categorías',
      'hero.statBilingual': 'Bilingüe',
      'hero.statCommissions': 'Comisiones',
      'search.label': 'Buscar',
      'search.placeholder': '¿Qué estás buscando?',
      'search_placeholder': '¿Qué estás buscando?',
      'search.category': 'Categoría',
      'search.location': 'Ubicación',
      'search.allCategories': 'Todas las categorías',
      'search.button': 'Buscar',
      'search': 'Buscar',
      'search.note': 'La búsqueda estará conectada a datos reales en una fase posterior.',
      'categories.eyebrow': 'Explora',
      'categories.title': 'Categorías principales',
      'categories.desc': 'Explora las principales secciones de la plataforma y encuentra exactamente lo que buscas en Palma Soriano.',
      'cat.buySell': 'Comprar y vender',
      'cat.buySellDesc': 'Artículos entre particulares, con trato directo y sin intermediarios.',
      'cat.businesses': 'Negocios',
      'cat.businessesDesc': 'Directorio de negocios, emprendedores y comercios locales.',
      'cat.services': 'Servicios',
      'cat.servicesDesc': 'Profesionales y oficios disponibles cerca de ti.',
      'cat.properties': 'Inmuebles',
      'cat.propertiesDesc': 'Casas, alquileres y espacios disponibles en la zona.',
      'cat.jobs': 'Empleo',
      'cat.jobsDesc': 'Ofertas laborales y talento local en un solo lugar.',
      'cat.wanted': 'Busco',
      'cat.wantedDesc': 'Publica lo que necesitas y deja que la comunidad te ayude.',
      'buy_sell': 'Comprar y vender',
      'buy_sell_desc': 'Anuncios clasificados con contacto directo entre compradores y vendedores. No hay carrito, checkout, pasarela de pago ni comisiones.',
      'commercial_directory': 'Directorio comercial',
      'commercial_directory_title': 'Directorio comercial',
      'commercial_directory_desc': 'Explora las categorías comerciales. Toca una categoría para ver sus subcategorías y los negocios registrados.',
      'public_institutions': 'Instituciones y servicios públicos',
      'public_institutions_title': 'Instituciones y Servicios Públicos',
      'public_institutions_desc': 'Sección informativa independiente del directorio comercial. Estas fichas no son negocios privados, no tienen promoción comercial pagada y no incluyen botones de compra.',
      'public_institutions_note': 'No se cobra por consultar información de salud o educación pública.',
      'entity_type_label': 'Tipo de entidad',
      'entity_type_all': 'Todos los tipos de entidad',
      'entity_state': 'Estatal',
      'entity_mipyme_state': 'MIPYME estatal',
      'entity_mipyme_private': 'MIPYME privada',
      'entity_tcp': 'Trabajador por cuenta propia',
      'entity_coop_agro': 'Cooperativa agropecuaria',
      'entity_coop_non_agro': 'Cooperativa no agropecuaria',
      'entity_mixed': 'Empresa mixta',
      'entity_foreign': 'Empresa extranjera autorizada',
      'entity_local_project': 'Proyecto de desarrollo local',
      'entity_other': 'Otra modalidad autorizada',
      'entity_type_note': 'Filtro independiente. No es una categoría comercial.',
      'cat_1_name': 'Comercio y tiendas',
      'cat_2_name': 'Gastronomía y alimentación',
      'cat_3_name': 'Agricultura, ganadería y pesca',
      'cat_4_name': 'Industria, fabricación y producción',
      'cat_5_name': 'Construcción e instalaciones',
      'cat_6_name': 'Automotores y transporte',
      'cat_7_name': 'Turismo y alojamiento',
      'cat_8_name': 'Belleza y cuidado personal',
      'cat_9_name': 'Servicios domésticos y reparaciones',
      'cat_10_name': 'Tecnología y servicios digitales',
      'cat_11_name': 'Marketing, publicidad y comunicación',
      'cat_12_name': 'Servicios profesionales y técnicos',
      'cat_13_name': 'Inmobiliarias y alquileres',
      'cat_14_name': 'Cultura, arte y entretenimiento',
      'cat_15_name': 'Deportes y recreación',
      'cat_16_name': 'Servicios veterinarios y animales',
      'cat_17_name': 'Servicios ambientales y otros',
      'cat_18_name': 'Otras actividades comerciales autorizadas',
      'pub_health_name': 'Salud pública',
      'pub_health_sub': 'Hospitales, policlínicos, consultorios médicos, clínicas estomatológicas, hogares maternos, hogares de ancianos, farmacias estatales, laboratorios, bancos de sangre y servicios de urgencias.',
      'pub_education_name': 'Educación pública',
      'pub_education_sub': 'Círculos infantiles, escuelas primarias, secundarias básicas, preuniversitarios, politécnicos, universidades, escuelas especiales y centros de formación.',
      'pub_admin_name': 'Administración y atención ciudadana',
      'pub_admin_sub': 'Oficinas municipales, registros civiles, oficinas de trámites, oficinas tributarias, servicios de vivienda y atención a la población.',
      'pub_basic_name': 'Servicios básicos',
      'pub_basic_sub': 'Electricidad, agua, acueducto, gas, comunales, saneamiento y recogida de residuos.',
      'pub_other_name': 'Otras instituciones',
      'pub_other_sub': 'Correos, bibliotecas, museos, casas de cultura, instalaciones deportivas públicas, terminales de transporte y servicios funerarios.',
      'featured.eyebrow': 'Comunidad local',
      'featured.title': 'Negocios destacados',
      'featured.desc': 'Conoce los negocios que impulsan la economía local. Aquí aparecerán perfiles reales destacados de Palma Soriano.',
      'featured.sponsored': 'Destacado',
      'featured.emptySlotTitle': 'Tu negocio aquí',
      'featured.emptySlotDesc': 'Cuando haya negocios reales destacados, aparecerán en esta sección.',
      'featured_businesses': 'Negocios destacados',
      'demo.badge': 'Ejemplo de diseño',
      'demo.businessTitle': 'Perfil de negocio (demostración)',
      'demo.businessMeta': 'Palma Soriano · Ejemplo visual, no es un negocio real',
      'demo.businessDesc': 'Así se verá un perfil destacado cuando un negocio real publique su información.',
      'demo.spotTitle': 'Espacio destacado (demostración)',
      'demo.spotMeta': 'Palma Soriano · Ejemplo visual, no es un negocio real',
      'demo.spotDesc': 'Este espacio está listo para negocios reales que quieran mayor visibilidad.',
      'recent.eyebrow': 'Novedades',
      'recent.title': 'Últimos anuncios',
      'recent.desc': 'Publicaciones recientes de la comunidad. Los anuncios se mantienen hasta que su dueño decida cambiarlos.',
      'recent.emptyTitle': 'Todavía no hay anuncios publicados',
      'recent.emptyText': '¡Sé el primero en publicar! Cuando haya anuncios reales, aparecerán aquí.',
      'latest_posts': 'Últimas publicaciones',
      'no_posts': 'Todavía no hay anuncios publicados',
      'be_first': '¡Sé el primero en publicar!',
      'publish_now': 'Publicar ahora →',
      'see_all': 'Ver todos →',
      'no_businesses': 'Tu negocio puede aparecer aquí',
      'business_invitation': 'Descubre negocios y emprendimientos de Palma Soriano.',
      'publish_business': 'Publicar mi negocio',
      'have_business': '¿Tienes un negocio?',
      'promote_business': '¡Destaca tus servicios en Palma Conecta!',
      'community_title': 'Nuestra comunidad crece contigo',
      'template.category': 'Categoría',
      'template.title': 'Título del anuncio',
      'template.price': 'Precio',
      'template.meta': 'Ubicación · Información básica',
      'template.details': 'Ver detalles',
      'banner.eyebrow': 'Para comerciantes y emprendedores',
      'banner.title': '¿Tienes un negocio en Palma?',
      'banner.text': 'Crea tu perfil, muestra lo que ofreces y conecta directamente con nuevos clientes en tu comunidad.',
      'banner.cta': 'Publicar mi negocio',
      'banner.note': 'Sin pagos en línea ni comisiones',
      'footer.about': 'La plataforma comunitaria de Palma Soriano para descubrir negocios, servicios, empleos y oportunidades locales.',
      'footer.navigation': 'Navegación',
      'footer.info': 'Información',
      'footer.contact': 'Contacto',
      'footer.terms': 'Términos y privacidad',
      'footer.future': 'Espacios preparados para futuras secciones.',
      'footer.creatorTitle': 'Creación',
      'footer.creator': 'Creado por QBA DISEÑO Y FFREEMA Y DISEÑO',
      'footer.direct': 'Palma Conecta conecta personas directamente, sin intermediarios ni pagos en línea.',
      'footer.rights': 'Todos los derechos reservados.',
      'footer_creator': 'Creado por QBA DISEÑO Y FFREEMA Y DISEÑO',
      'municipalities.note': 'La cobertura por municipios se ampliará progresivamente. Por ahora, la ubicación inicial es Palma Soriano.',
      'municipality_section_title': 'Conecta con tu municipio',
      'municipality_section_description': 'Palma Soriano es nuestro punto de partida.',
      'palma_soriano': 'Palma Soriano',
      'businesses.pageTitle': 'Negocios en Palma',
      'businesses.pageDesc': 'Descubre negocios y emprendedores de Palma Soriano. Perfiles permanentes para conectar con la comunidad.',
      'businesses.emptyTitle': 'Aún no hay negocios publicados',
      'businesses.emptyText': 'Cuando los negocios reales creen su perfil, aparecerán aquí.',
      'services.pageTitle': 'Servicios en Palma',
      'services.pageDesc': 'Encuentra profesionales y oficios ofreciendo sus servicios en Palma Soriano con contacto directo.',
      'services.emptyTitle': 'Aún no hay servicios publicados',
      'services.emptyText': 'Cuando se publiquen servicios reales, aparecerán aquí.',
      'properties.pageTitle': 'Inmuebles en Palma',
      'properties.pageDesc': 'Explora casas, alquileres y espacios disponibles en Palma Soriano.',
      'properties.emptyTitle': 'Aún no hay inmuebles publicados',
      'properties.emptyText': 'Cuando se publiquen inmuebles reales, aparecerán aquí.',
      'jobs.pageTitle': 'Empleo en Palma',
      'jobs.pageDesc': 'Conecta talento local con oportunidades laborales en Palma Soriano.',
      'jobs.emptyTitle': 'Aún no hay ofertas de empleo',
      'jobs.emptyText': 'Cuando se publiquen ofertas reales, aparecerán aquí.',
      'jobs_section_desc': 'Ofertas y búsquedas de empleo con contacto directo. Sección general independiente del directorio comercial.',
      'wanted.pageTitle': 'Busco en Palma',
      'wanted.pageDesc': 'Publica lo que necesitas encontrar o comprar y recibe respuesta de la comunidad.',
      'wanted.emptyTitle': 'Aún no hay publicaciones de búsqueda',
      'wanted.emptyText': '¿Necesitas algo? Sé el primero en publicar lo que buscas.',
      'wanted_section_desc': 'Publicaciones de personas que buscan productos, servicios u oportunidades. Contacto directo, sin intermediación.',
      'properties_section_desc': 'Anuncios de inmuebles y alquileres con contacto directo. Sección general independiente del directorio comercial.',
      'fast_light': 'Rápido y ligero',
      'mobile_ready': 'Adaptado a móviles',
      'safe_reliable': 'Seguro y confiable',
      'for_our_people': 'Para nuestra gente',
      'account.login': 'Iniciar sesión',
      'account.register': 'Crear cuenta',
      'account.logout': 'Cerrar sesión',
      'account.profile': 'Mi cuenta',
      'listing.detail': 'Detalle de publicación',
      'listing.back': 'Volver',
      'listing.contact': 'Contacto directo',
      'listing.call': 'Llamar',
      'listing.whatsapp': 'WhatsApp',
      'listing.location': 'Ubicación',
      'listing.category': 'Categoría',
      'listing.seller': 'Vendedor / Negocio',
      'listing.no_contact': 'Contacto no disponible.',
      'listing.note': 'Sin carrito, sin pagos en línea ni comisiones. Contacto directo.',
      'filter.subcategory': 'Subcategoría',
      'filter.all_subcategories': 'Todas las subcategorías',
      'filter.all_locations': 'Todas las ubicaciones',
      'clear_filters': 'Limpiar filtros',
      'results.publications': 'Publicaciones',
      'results.businesses': 'Negocios',
      'status.active': 'Activa',
      'status.paused': 'Pausada',
      'status.sold': 'Vendida',
      'status.deleted': 'Eliminada'
    },
    en: {
      'brand.tagline': 'All of Palma, in one place.',
      'brand.s1': 'Post',
      'brand.s2': 'Find',
      'brand.s3': 'Connect',
      'brand_slogan': 'Post · Find · Connect',
      'nav.home': 'Home',
      'nav.categories': 'Categories',
      'nav.businesses': 'Businesses',
      'nav.jobs': 'Jobs',
      'nav.municipalities': 'Municipalities',
      'nav.account': 'My Account',
      'nav.post': 'Post an Ad',
      'nav.menuOpen': 'Open menu',
      'nav.menuClose': 'Close menu',
      'home': 'Home',
      'categories': 'Categories',
      'municipalities': 'Municipalities',
      'businesses': 'Businesses',
      'jobs': 'Jobs',
      'publish': 'Post',
      'account': 'My Account',
      'services': 'Services',
      'properties': 'Properties',
      'wanted': 'Wanted',
      'messages': 'Messages',
      'profile': 'Profile',
      'hero.eyebrow': 'Community · Local commerce · Palma Soriano',
      'hero.title.pre': 'All of Palma,',
      'hero.title.hl': 'in one place.',
      'hero.subtitle': 'Find products, businesses, services, and opportunities near you. The local platform connecting our community.',
      'hero_description': 'Buy, sell, offer services, and find what you need in Palma Soriano.',
      'hero.photoPlaceholder': 'Reserved space for a real photo of Palma Soriano',
      'hero.statCategories': 'Categories',
      'hero.statBilingual': 'Bilingual',
      'hero.statCommissions': 'Commissions',
      'search.label': 'Search',
      'search.placeholder': 'What are you looking for?',
      'search_placeholder': 'What are you looking for?',
      'search.category': 'Category',
      'search.location': 'Location',
      'search.allCategories': 'All categories',
      'search.button': 'Search',
      'search': 'Search',
      'search.note': 'Search will be connected to real data in a later phase.',
      'categories.eyebrow': 'Explore',
      'categories.title': 'Main categories',
      'categories.desc': 'Explore the main sections of the platform and find exactly what you need in Palma Soriano.',
      'cat.buySell': 'Buy & Sell',
      'cat.buySellDesc': 'Items between individuals, with direct contact and no middlemen.',
      'cat.businesses': 'Businesses',
      'cat.businessesDesc': 'A directory of local businesses, entrepreneurs, and shops.',
      'cat.services': 'Services',
      'cat.servicesDesc': 'Professionals and skilled trades available near you.',
      'cat.properties': 'Properties',
      'cat.propertiesDesc': 'Homes, rentals, and spaces available in the area.',
      'cat.jobs': 'Jobs',
      'cat.jobsDesc': 'Job offers and local talent, all in one place.',
      'cat.wanted': 'Wanted',
      'cat.wantedDesc': 'Post what you need and let the community help you.',
      'buy_sell': 'Buy & Sell',
      'buy_sell_desc': 'Classified ads with direct contact between buyers and sellers. No cart, checkout, payment gateway, or commissions.',
      'commercial_directory': 'Business directory',
      'commercial_directory_title': 'Business directory',
      'commercial_directory_desc': 'Explore business categories. Tap a category to see its subcategories and registered businesses.',
      'public_institutions': 'Public institutions and services',
      'public_institutions_title': 'Public Institutions and Services',
      'public_institutions_desc': 'Informational section independent from the business directory. These listings are not private businesses, have no paid promotion, and do not include purchase buttons.',
      'public_institutions_note': 'There is no charge for consulting public health or education information.',
      'entity_type_label': 'Entity type',
      'entity_type_all': 'All entity types',
      'entity_state': 'State-owned',
      'entity_mipyme_state': 'State MSME',
      'entity_mipyme_private': 'Private MSME',
      'entity_tcp': 'Self-employed worker',
      'entity_coop_agro': 'Agricultural cooperative',
      'entity_coop_non_agro': 'Non-agricultural cooperative',
      'entity_mixed': 'Mixed company',
      'entity_foreign': 'Authorized foreign company',
      'entity_local_project': 'Local development project',
      'entity_other': 'Other authorized modality',
      'entity_type_note': 'Independent filter. It is not a business category.',
      'cat_1_name': 'Commerce and shops',
      'cat_2_name': 'Food and dining',
      'cat_3_name': 'Agriculture, livestock, and fishing',
      'cat_4_name': 'Industry, manufacturing, and production',
      'cat_5_name': 'Construction and installations',
      'cat_6_name': 'Automotive and transport',
      'cat_7_name': 'Tourism and accommodation',
      'cat_8_name': 'Beauty and personal care',
      'cat_9_name': 'Household services and repairs',
      'cat_10_name': 'Technology and digital services',
      'cat_11_name': 'Marketing, advertising, and communication',
      'cat_12_name': 'Professional and technical services',
      'cat_13_name': 'Real estate and rentals',
      'cat_14_name': 'Culture, art, and entertainment',
      'cat_15_name': 'Sports and recreation',
      'cat_16_name': 'Veterinary and animal services',
      'cat_17_name': 'Environmental and other services',
      'cat_18_name': 'Other authorized business activities',
      'pub_health_name': 'Public health',
      'pub_health_sub': 'Hospitals, polyclinics, medical offices, dental clinics, maternity homes, nursing homes, state pharmacies, laboratories, blood banks, and emergency services.',
      'pub_education_name': 'Public education',
      'pub_education_sub': 'Daycare centers, primary schools, junior high schools, pre-university schools, polytechnic schools, universities, special schools, and training centers.',
      'pub_admin_name': 'Administration and citizen services',
      'pub_admin_sub': 'Municipal offices, civil registries, processing offices, tax offices, housing services, and citizen assistance.',
      'pub_basic_name': 'Basic services',
      'pub_basic_sub': 'Electricity, water, aqueduct, gas, municipal services, sanitation, and waste collection.',
      'pub_other_name': 'Other institutions',
      'pub_other_sub': 'Post offices, libraries, museums, cultural centers, public sports facilities, transport terminals, and funeral services.',
      'featured.eyebrow': 'Local community',
      'featured.title': 'Featured businesses',
      'featured.desc': 'Discover the businesses driving the local economy. Real featured profiles from Palma Soriano will appear here.',
      'featured.sponsored': 'Featured',
      'featured.emptySlotTitle': 'Your business here',
      'featured.emptySlotDesc': 'When real featured businesses exist, they will appear in this section.',
      'featured_businesses': 'Featured businesses',
      'demo.badge': 'Design example',
      'demo.businessTitle': 'Business profile (demo)',
      'demo.businessMeta': 'Palma Soriano · Visual example, not a real business',
      'demo.businessDesc': 'This is how a featured profile will look when a real business publishes its information.',
      'demo.spotTitle': 'Featured space (demo)',
      'demo.spotMeta': 'Palma Soriano · Visual example, not a real business',
      'demo.spotDesc': 'This space is ready for real businesses that want more visibility.',
      'recent.eyebrow': 'What\'s new',
      'recent.title': 'Latest listings',
      'recent.desc': 'Recent community posts. Listings stay until their owner decides to change them.',
      'recent.emptyTitle': 'No listings published yet',
      'recent.emptyText': 'Be the first to post! When real listings exist, they will appear here.',
      'latest_posts': 'Latest posts',
      'no_posts': 'No listings published yet',
      'be_first': 'Be the first to post!',
      'publish_now': 'Post now →',
      'see_all': 'See all →',
      'no_businesses': 'Your business can appear here',
      'business_invitation': 'Discover businesses and entrepreneurs in Palma Soriano.',
      'publish_business': 'Post my business',
      'have_business': 'Do you have a business?',
      'promote_business': 'Highlight your services on Palma Conecta!',
      'community_title': 'Our community grows with you',
      'template.category': 'Category',
      'template.title': 'Listing title',
      'template.price': 'Price',
      'template.meta': 'Location · Basic information',
      'template.details': 'View details',
      'banner.eyebrow': 'For merchants and entrepreneurs',
      'banner.title': 'Do you have a business in Palma?',
      'banner.text': 'Create your profile, showcase what you offer, and connect directly with new customers in your community.',
      'banner.cta': 'Post my business',
      'banner.note': 'No online payments or commissions',
      'footer.about': 'Palma Soriano\'s community platform for discovering local businesses, services, jobs, and opportunities.',
      'footer.navigation': 'Navigation',
      'footer.info': 'Information',
      'footer.contact': 'Contact',
      'footer.terms': 'Terms and privacy',
      'footer.future': 'Spaces prepared for future sections.',
      'footer.creatorTitle': 'Created by',
      'footer.creator': 'Creado por QBA DISEÑO Y FFREEMA Y DISEÑO',
      'footer.direct': 'Palma Conecta connects people directly, with no intermediaries or online payments.',
      'footer.rights': 'All rights reserved.',
      'footer_creator': 'Creado por QBA DISEÑO Y FFREEMA Y DISEÑO',
      'municipalities.note': 'Municipality coverage will be expanded progressively. For now, the initial location is Palma Soriano.',
      'municipality_section_title': 'Connect with your municipality',
      'municipality_section_description': 'Palma Soriano is our starting point.',
      'palma_soriano': 'Palma Soriano',
      'businesses.pageTitle': 'Businesses in Palma',
      'businesses.pageDesc': 'Discover businesses and entrepreneurs in Palma Soriano. Permanent profiles to connect with the community.',
      'businesses.emptyTitle': 'No businesses published yet',
      'businesses.emptyText': 'When real businesses create their profile, they will appear here.',
      'services.pageTitle': 'Services in Palma',
      'services.pageDesc': 'Find professionals and trades offering their services in Palma Soriano with direct contact.',
      'services.emptyTitle': 'No services published yet',
      'services.emptyText': 'When real services are published, they will appear here.',
      'properties.pageTitle': 'Properties in Palma',
      'properties.pageDesc': 'Explore homes, rentals, and spaces available in Palma Soriano.',
      'properties.emptyTitle': 'No properties published yet',
      'properties.emptyText': 'When real properties are published, they will appear here.',
      'jobs.pageTitle': 'Jobs in Palma',
      'jobs.pageDesc': 'Connect local talent with job opportunities in Palma Soriano.',
      'jobs.emptyTitle': 'No job offers yet',
      'jobs.emptyText': 'When real offers are published, they will appear here.',
      'jobs_section_desc': 'Job offers and searches with direct contact. General section independent from the business directory.',
      'wanted.pageTitle': 'Wanted in Palma',
      'wanted.pageDesc': 'Post what you need to find or buy and get responses from the community.',
      'wanted.emptyTitle': 'No wanted posts yet',
      'wanted.emptyText': 'Need something? Be the first to post what you are looking for.',
      'wanted_section_desc': 'Posts from people looking for products, services, or opportunities. Direct contact, no intermediation.',
      'properties_section_desc': 'Property and rental listings with direct contact. General section independent from the business directory.',
      'fast_light': 'Fast and lightweight',
      'mobile_ready': 'Mobile ready',
      'safe_reliable': 'Safe and reliable',
      'for_our_people': 'For our people',
      'account.login': 'Log in',
      'account.register': 'Create account',
      'account.logout': 'Log out',
      'account.profile': 'My account',
      'listing.detail': 'Listing detail',
      'listing.back': 'Back',
      'listing.contact': 'Direct contact',
      'listing.call': 'Call',
      'listing.whatsapp': 'WhatsApp',
      'listing.location': 'Location',
      'listing.category': 'Category',
      'listing.seller': 'Seller / Business',
      'listing.no_contact': 'Contact unavailable.',
      'listing.note': 'No cart, no online payments, no commissions. Direct contact.',
      'filter.subcategory': 'Subcategory',
      'filter.all_subcategories': 'All subcategories',
      'filter.all_locations': 'All locations',
      'clear_filters': 'Clear filters',
      'results.publications': 'Listings',
      'results.businesses': 'Businesses',
      'status.active': 'Active',
      'status.paused': 'Paused',
      'status.sold': 'Sold',
      'status.deleted': 'Deleted'
    }
  };

  function getSavedLang() {
    try {
      var saved = localStorage.getItem(LANG_KEY);
      if (SUPPORTED.indexOf(saved) !== -1) return saved;
    } catch (e) { /* localStorage unavailable */ }
    return DEFAULT_LANG;
  }

  function saveLang(lang) {
    try { localStorage.setItem(LANG_KEY, lang); } catch (e) { /* ignore */ }
  }

  function getLang() {
    var htmlLang = (document.documentElement.lang || '').toLowerCase();
    if (SUPPORTED.indexOf(htmlLang) !== -1) return htmlLang;
    return getSavedLang();
  }

  function applyLanguage(lang) {
    if (SUPPORTED.indexOf(lang) === -1) lang = DEFAULT_LANG;
    var dict = translations[lang] || translations[DEFAULT_LANG];

    document.documentElement.lang = lang;

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      if (dict[key] !== undefined) el.textContent = dict[key];
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
      var key = el.getAttribute('data-i18n-placeholder');
      if (dict[key] !== undefined) el.setAttribute('placeholder', dict[key]);
    });

    document.querySelectorAll('[data-i18n-aria-label]').forEach(function (el) {
      var key = el.getAttribute('data-i18n-aria-label');
      if (dict[key] !== undefined) el.setAttribute('aria-label', dict[key]);
    });

    document.querySelectorAll('[data-i18n-title]').forEach(function (el) {
      var key = el.getAttribute('data-i18n-title');
      if (dict[key] !== undefined) el.setAttribute('title', dict[key]);
    });

    var langBtns = document.querySelectorAll('.language-btn[data-language], .language-btn[data-lang], .lang-btn[data-language], .lang-btn[data-lang]');
    langBtns.forEach(function (btn) {
      var btnLang = btn.getAttribute('data-lang') || btn.getAttribute('data-language');
      var active = btnLang === lang;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    var toggle = document.querySelector('.menu-toggle, .mobile-menu-button, #mobile-menu-button');
    var nav = document.getElementById('site-nav') || document.getElementById('mobile-menu');
    if (toggle) {
      var isOpen = nav ? (nav.classList.contains('open') || !nav.hasAttribute('hidden')) : false;
      var key = isOpen ? 'nav.menuClose' : 'nav.menuOpen';
      if (dict[key] !== undefined) toggle.setAttribute('aria-label', dict[key]);
    }

    saveLang(lang);
    document.dispatchEvent(new CustomEvent('pc:langchange', { detail: { lang: lang } }));
  }

  function initLanguage() {
    var lang = getSavedLang();
    applyLanguage(lang);

    var langBtns = document.querySelectorAll('.language-btn[data-language], .language-btn[data-lang], .lang-btn[data-language], .lang-btn[data-lang]');
    langBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var selected = btn.getAttribute('data-lang') || btn.getAttribute('data-language');
        if (selected) applyLanguage(selected);
      });
    });
  }

  function closeMobileMenu(menu, toggle) {
    if (!menu) return;
    menu.classList.remove('open');
    menu.setAttribute('hidden', '');
    if (toggle) {
      toggle.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      var dict = translations[getLang()] || translations[DEFAULT_LANG];
      if (dict['nav.menuOpen']) toggle.setAttribute('aria-label', dict['nav.menuOpen']);
    }
  }

  function openMobileMenu(menu, toggle) {
    if (!menu) return;
    menu.classList.add('open');
    menu.removeAttribute('hidden');
    if (toggle) {
      toggle.classList.add('open');
      toggle.setAttribute('aria-expanded', 'true');
      var dict = translations[getLang()] || translations[DEFAULT_LANG];
      if (dict['nav.menuClose']) toggle.setAttribute('aria-label', dict['nav.menuClose']);
    }
  }

  function initMenu() {
    var toggle = document.querySelector('.menu-toggle, .mobile-menu-button, #mobile-menu-button');
    var nav = document.getElementById('site-nav') || document.getElementById('mobile-menu');
    if (!toggle || !nav) return;

    toggle.addEventListener('click', function (e) {
      e.preventDefault();
      var isHidden = nav.hasAttribute('hidden');
      var isOpen = nav.classList.contains('open') || !isHidden;
      if (isOpen) closeMobileMenu(nav, toggle);
      else openMobileMenu(nav, toggle);
    });

    nav.querySelectorAll('a[href]').forEach(function (link) {
      link.addEventListener('click', function () {
        closeMobileMenu(nav, toggle);
      });
    });

    document.addEventListener('click', function (e) {
      var isOpen = nav.classList.contains('open') || !nav.hasAttribute('hidden');
      if (!isOpen) return;
      if (nav.contains(e.target) || toggle.contains(e.target)) return;
      closeMobileMenu(nav, toggle);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        var isOpen = nav.classList.contains('open') || !nav.hasAttribute('hidden');
        if (isOpen) {
          closeMobileMenu(nav, toggle);
          toggle.focus();
        }
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 900) {
        var isSiteNav = nav.id === 'site-nav';
        if (isSiteNav) closeMobileMenu(nav, toggle);
      }
    });
  }

  function initYear() {
    var el = document.getElementById('current-year');
    if (el) el.textContent = String(new Date().getFullYear());
  }

  function normalizeText(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();
  }

  function initSearchForm() {
    var form = document.getElementById('search-form') || document.querySelector('.search-form') || document.querySelector('.search-panel');
    if (!form) return;
    var input = form.querySelector('#search-input, input[type="search"], input[name="q"]');
    if (!input) return;

    var clearBtn = form.querySelector('[data-search-clear]');
    var noResults = document.getElementById('search-no-results');
    if (!noResults) {
      noResults = document.createElement('p');
      noResults.id = 'search-no-results';
      noResults.setAttribute('aria-live', 'polite');
      noResults.style.display = 'none';
      noResults.style.marginTop = '8px';
      noResults.style.fontSize = '14px';
      noResults.style.color = '#71808b';
      form.appendChild(noResults);
    }

    function searchableItems() {
      return Array.prototype.slice.call(document.querySelectorAll(
        '#directorio-comercial .category-card, .categories-section .category-card, .content-panel .empty-business, .municipality-card'
      ));
    }

    function resetSearch() {
      searchableItems().forEach(function (el) { el.style.display = ''; });
      noResults.style.display = 'none';
      noResults.textContent = '';
    }

    function runSearch() {
      var q = normalizeText(input.value);
      if (!q) {
        resetSearch();
        return;
      }
      var items = searchableItems();
      if (!items.length) {
        noResults.style.display = 'none';
        return;
      }
      var matches = 0;
      items.forEach(function (el) {
        var text = normalizeText(el.textContent);
        var match = text.indexOf(q) !== -1;
        el.style.display = match ? '' : 'none';
        if (match) matches += 1;
      });
      if (matches === 0) {
        var lang = getLang();
        noResults.textContent = lang === 'en' ? 'No matches found in available content.' : 'No se encontraron coincidencias en el contenido disponible.';
        noResults.style.display = 'block';
      } else {
        noResults.style.display = 'none';
        noResults.textContent = '';
      }
    }

    form.addEventListener('submit', function (e) {
      var action = (form.getAttribute('action') || '').trim();
      var q = (input.value || '').trim();
      if (action) {
        e.preventDefault();
        var url = new URL(action, window.location.origin);
        if (q) url.searchParams.set('q', q); else url.searchParams.delete('q');
        window.location.href = url.toString();
        return;
      }
      e.preventDefault();
      runSearch();
    });

    input.addEventListener('input', function () {
      if (!normalizeText(input.value)) resetSearch();
    });

    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        input.value = '';
        resetSearch();
        input.focus();
      });
    }
  }

  function initEntityFilter() {
    var filter = document.getElementById('entity-type-filter');
    if (!filter) return;
    filter.addEventListener('change', function () {
      var value = filter.value || '';
      var items = document.querySelectorAll('[data-entity-type]');
      if (!items.length) {
        // No hay elementos con información de tipo de entidad para filtrar todavía.
        return;
      }
      items.forEach(function (el) {
        var type = el.getAttribute('data-entity-type') || '';
        el.style.display = !value || type === value ? '' : 'none';
      });
    });
  }

  function initSectionNavigation() {
    document.querySelectorAll('a[href^="#"]').forEach(function (link) {
      link.addEventListener('click', function (e) {
        var href = link.getAttribute('href');
        if (!href || href === '#') return;
        var id = href.slice(1);
        var target = document.getElementById(id);
        if (!target) return;
        e.preventDefault();
        var header = document.querySelector('.main-header, .site-header');
        var offset = header ? header.getBoundingClientRect().height + 8 : 0;
        var top = target.getBoundingClientRect().top + window.pageYOffset - offset;
        window.scrollTo({ top: top < 0 ? 0 : top, behavior: 'smooth' });
        if (history && history.pushState) {
          history.pushState(null, '', '#' + id);
        }
      });
    });
  }

  function initHeaderScroll() {
    var header = document.querySelector('.site-header');
    if (!header) return;
    var onScroll = function () {
      header.classList.toggle('scrolled', window.scrollY > 10);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  function initReveal() {
    var els = document.querySelectorAll('.section, .page-hero, .hero');
    if (!els.length) return;
    if (!('IntersectionObserver' in window)) {
      els.forEach(function (e) { e.classList.add('visible'); });
      return;
    }
    els.forEach(function (el) { el.classList.add('reveal'); });
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('visible');
          obs.unobserve(en.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
    els.forEach(function (el) { obs.observe(el); });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initYear();
    initMenu();
    initLanguage();
    initSearchForm();
    initEntityFilter();
    initSectionNavigation();
    initHeaderScroll();
    initReveal();
  });
})();
