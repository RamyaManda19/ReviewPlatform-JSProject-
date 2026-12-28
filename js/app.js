
/* ==========================================================================
   Spotly — Core Application Data, State Store & Shared UI Utilities
   Pure Vanilla JavaScript (ES6+) with localStorage persistence
   ========================================================================== */

const Spotly = (function () {
  'use strict';

  const STORAGE_KEYS = {
    USERS: 'spotly_users_v1',
    SESSION: 'spotly_session_v1',
    REVIEWS: 'spotly_reviews_v1',
    FAVORITES: 'spotly_favorites_v1',
    CATEGORIES: 'spotly_categories_v1',
    HELPFUL: 'spotly_helpful_v1',
    VIEW_MODE: 'spotly_view_mode_v1'
  };

  /* ------------------------------------------------------------------------
     Default Categories (Editable via Admin Dashboard)
     ------------------------------------------------------------------------ */
  const DEFAULT_CATEGORIES = [
    { id: 'restaurants', name: 'Restaurants', icon: 'utensils', description: 'Top-rated local dining, bistros, and street food.' },
    { id: 'coffee', name: 'Coffee & Tea', icon: 'coffee', description: 'Specialty roasters, bakeries, and cozy cafes.' },
    { id: 'shopping', name: 'Shopping', icon: 'bag', description: 'Independent boutiques, bookstores, and local shops.' },
    { id: 'hotels', name: 'Hotels', icon: 'hotel', description: 'Boutique stays, city retreats, and luxury suites.' },
    { id: 'beauty', name: 'Beauty & Spas', icon: 'spa', description: 'Relaxing day spas, salons, and wellness studios.' },
    { id: 'home', name: 'Home Services', icon: 'home', description: 'Trusted remodelers, designers, and repair pros.' },
    { id: 'fitness', name: 'Fitness', icon: 'dumbbell', description: 'Modern gyms, training clubs, and movement studios.' },
    { id: 'auto', name: 'Auto Services', icon: 'wrench', description: 'Honest mechanics, detailing, and maintenance shops.' }
  ];

  /* ------------------------------------------------------------------------
     18 Realistic Sample Businesses
     ------------------------------------------------------------------------ */
  const BUSINESSES = [
    {
      id: 'b-1',
      name: 'Nonna Flora Trattoria',
      categoryId: 'restaurants',
      subcategory: 'Italian · Wood-Fired Pizza',
      price: '$$',
      priceLevel: 2,
      address: '418 Valencia St',
      neighborhood: 'Mission District',
      city: 'San Francisco, CA',
      distance: 0.8,
      phone: '(415) 555-0142',
      website: 'https://nonnaflora.example.com',
      isOpen: true,
      todayHours: '11:30 AM – 10:30 PM',
      image: 'assets/images/biz-pizza.jpg',
      gallery: [
        'assets/images/biz-pizza.jpg',
        'assets/images/biz-pasta.jpg',
        'assets/images/hero-dining.jpg',
        'assets/images/biz-cocktail.jpg'
      ],
      description: 'Neighborhood Italian trattoria serving naturally leavened wood-fired pizzas, handmade regional pastas, and coastal wines in a warm candlelit dining room.',
      tags: ['Outdoor Seating', 'Wood-Fired Oven', 'Vegetarian Options', 'Wine Bar', 'Reservations'],
      hours: [
        { day: 'Mon', time: '11:30 AM – 9:30 PM' },
        { day: 'Tue', time: '11:30 AM – 9:30 PM' },
        { day: 'Wed', time: '11:30 AM – 10:00 PM' },
        { day: 'Thu', time: '11:30 AM – 10:00 PM' },
        { day: 'Fri', time: '11:30 AM – 11:00 PM' },
        { day: 'Sat', time: '12:00 PM – 11:00 PM' },
        { day: 'Sun', time: '12:00 PM – 9:00 PM' }
      ],
      featured: true
    },
    {
      id: 'b-2',
      name: 'Kuroshio Omakase & Sushi',
      categoryId: 'restaurants',
      subcategory: 'Japanese · Sushi Bar',
      price: '$$$',
      priceLevel: 3,
      address: '1204 Fillmore St',
      neighborhood: 'Fillmore',
      city: 'San Francisco, CA',
      distance: 1.6,
      phone: '(415) 555-0188',
      website: 'https://kuroshiosushi.example.com',
      isOpen: true,
      todayHours: '5:00 PM – 10:00 PM',
      image: 'assets/images/biz-sushi.jpg',
      gallery: [
        'assets/images/biz-sushi.jpg',
        'assets/images/biz-ramen.jpg',
        'assets/images/hero-dining.jpg'
      ],
      description: 'Intimate 16-seat hinoki counter highlighting dry-aged nigiri, seasonal Hokkaido uni, and small-batch junmai sake flights crafted with precision.',
      tags: ['Omakase Counter', 'Sake Pairing', 'Date Night', 'Reservations'],
      hours: [
        { day: 'Mon', time: 'Closed' },
        { day: 'Tue', time: '5:00 PM – 9:30 PM' },
        { day: 'Wed', time: '5:00 PM – 9:30 PM' },
        { day: 'Thu', time: '5:00 PM – 10:00 PM' },
        { day: 'Fri', time: '5:00 PM – 10:30 PM' },
        { day: 'Sat', time: '4:30 PM – 10:30 PM' },
        { day: 'Sun', time: '4:30 PM – 9:00 PM' }
      ],
      featured: true
    },
    {
      id: 'b-3',
      name: 'Roast & Crumb Coffee House',
      categoryId: 'coffee',
      subcategory: 'Coffee Roaster · Bakery',
      price: '$',
      priceLevel: 1,
      address: '782 Divisadero St',
      neighborhood: 'NoPa',
      city: 'San Francisco, CA',
      distance: 1.2,
      phone: '(415) 555-0194',
      website: 'https://roastandcrumb.example.com',
      isOpen: true,
      todayHours: '6:30 AM – 6:00 PM',
      image: 'assets/images/biz-coffee.jpg',
      gallery: [
        'assets/images/biz-coffee.jpg',
        'assets/images/biz-bakery.jpg',
        'assets/images/biz-brunch.jpg'
      ],
      description: 'Sunlit specialty coffee bar roasting single-origin beans daily alongside laminated croissants, cardamom buns, and seasonal pour-overs.',
      tags: ['Free Wi-Fi', 'Outdoor Patio', 'House Roasted', 'Vegan Milk Options'],
      hours: [
        { day: 'Mon', time: '6:30 AM – 6:00 PM' },
        { day: 'Tue', time: '6:30 AM – 6:00 PM' },
        { day: 'Wed', time: '6:30 AM – 6:00 PM' },
        { day: 'Thu', time: '6:30 AM – 6:00 PM' },
        { day: 'Fri', time: '6:30 AM – 6:30 PM' },
        { day: 'Sat', time: '7:30 AM – 6:30 PM' },
        { day: 'Sun', time: '7:30 AM – 5:00 PM' }
      ],
      featured: true
    },
    {
      id: 'b-4',
      name: 'Copper Griddle Burgers',
      categoryId: 'restaurants',
      subcategory: 'American · Burgers',
      price: '$',
      priceLevel: 1,
      address: '215 Telegraph Ave',
      neighborhood: 'Uptown',
      city: 'Oakland, CA',
      distance: 3.4,
      phone: '(510) 555-0123',
      website: 'https://coppergriddle.example.com',
      isOpen: true,
      todayHours: '11:00 AM – 10:00 PM',
      image: 'assets/images/biz-burger.jpg',
      gallery: [
        'assets/images/biz-burger.jpg',
        'assets/images/biz-cocktail.jpg',
        'assets/images/hero-dining.jpg'
      ],
      description: 'Dry-aged double smash burgers pressed crispy on a cast-iron flattop, house pickles, rosemary tallow fries, and craft milkshakes.',
      tags: ['Casual Dining', 'Takeout', 'Late Night', 'Craft Shakes'],
      hours: [
        { day: 'Mon', time: '11:00 AM – 9:30 PM' },
        { day: 'Tue', time: '11:00 AM – 9:30 PM' },
        { day: 'Wed', time: '11:00 AM – 10:00 PM' },
        { day: 'Thu', time: '11:00 AM – 10:00 PM' },
        { day: 'Fri', time: '11:00 AM – 11:30 PM' },
        { day: 'Sat', time: '11:00 AM – 11:30 PM' },
        { day: 'Sun', time: '11:30 AM – 9:00 PM' }
      ],
      featured: false
    },
    {
      id: 'b-5',
      name: 'Taquería Sol Dorado',
      categoryId: 'restaurants',
      subcategory: 'Mexican · Street Tacos',
      price: '$',
      priceLevel: 1,
      address: '1642 E 6th St',
      neighborhood: 'Eastside',
      city: 'Austin, TX',
      distance: 2.1,
      phone: '(512) 555-0155',
      website: 'https://soldorado.example.com',
      isOpen: true,
      todayHours: '10:00 AM – 11:00 PM',
      image: 'assets/images/biz-tacos.jpg',
      gallery: [
        'assets/images/biz-tacos.jpg',
        'assets/images/biz-cocktail.jpg',
        'assets/images/biz-brunch.jpg'
      ],
      description: 'Heirloom corn tortillas pressed fresh to order and stacked with mesquite-grilled carne asada, al pastor, charred salsas, and aguas frescas.',
      tags: ['Outdoor Patio', 'Gluten-Free Friendly', 'Fast Casual', 'Family Friendly'],
      hours: [
        { day: 'Mon', time: '10:00 AM – 10:00 PM' },
        { day: 'Tue', time: '10:00 AM – 10:00 PM' },
        { day: 'Wed', time: '10:00 AM – 10:00 PM' },
        { day: 'Thu', time: '10:00 AM – 11:00 PM' },
        { day: 'Fri', time: '10:00 AM – 12:00 AM' },
        { day: 'Sat', time: '9:00 AM – 12:00 AM' },
        { day: 'Sun', time: '9:00 AM – 9:30 PM' }
      ],
      featured: true
    },
    {
      id: 'b-6',
      name: 'Miso & Ember Ramen',
      categoryId: 'restaurants',
      subcategory: 'Japanese · Noodle Bar',
      price: '$$',
      priceLevel: 2,
      address: '910 Pike St',
      neighborhood: 'Capitol Hill',
      city: 'Seattle, WA',
      distance: 4.2,
      phone: '(206) 555-0177',
      website: 'https://misoember.example.com',
      isOpen: false,
      todayHours: '5:00 PM – 10:00 PM',
      image: 'assets/images/biz-ramen.jpg',
      gallery: [
        'assets/images/biz-ramen.jpg',
        'assets/images/biz-sushi.jpg',
        'assets/images/hero-dining.jpg'
      ],
      description: '18-hour smoked pork and mushroom broths ladled over springy house-extruded noodles, topped with torched chashu and jammy ajitama eggs.',
      tags: ['Vegetarian Broth', 'Counter Seating', 'Takeout', 'Cozy Vibe'],
      hours: [
        { day: 'Mon', time: 'Closed' },
        { day: 'Tue', time: '5:00 PM – 9:30 PM' },
        { day: 'Wed', time: '5:00 PM – 9:30 PM' },
        { day: 'Thu', time: '5:00 PM – 10:00 PM' },
        { day: 'Fri', time: '12:00 PM – 10:30 PM' },
        { day: 'Sat', time: '12:00 PM – 10:30 PM' },
        { day: 'Sun', time: '12:00 PM – 9:00 PM' }
      ],
      featured: false
    },
    {
      id: 'b-7',
      name: 'Saffron Courtyard Kitchen',
      categoryId: 'restaurants',
      subcategory: 'Indian · Regional Curry',
      price: '$$',
      priceLevel: 2,
      address: '543 College Ave',
      neighborhood: 'Rockridge',
      city: 'Berkeley, CA',
      distance: 2.9,
      phone: '(510) 555-0161',
      website: 'https://saffroncourtyard.example.com',
      isOpen: true,
      todayHours: '11:30 AM – 10:00 PM',
      image: 'assets/images/biz-indian.jpg',
      gallery: [
        'assets/images/biz-indian.jpg',
        'assets/images/hero-dining.jpg',
        'assets/images/biz-cocktail.jpg'
      ],
      description: 'Fragrant regional curries, blistered garlic naan straight from a clay tandoor, saffron biryani, and vibrant plant-based thalis.',
      tags: ['Vegetarian Friendly', 'Tandoor Oven', 'Group Dining', 'Delivery'],
      hours: [
        { day: 'Mon', time: '11:30 AM – 9:30 PM' },
        { day: 'Tue', time: '11:30 AM – 9:30 PM' },
        { day: 'Wed', time: '11:30 AM – 9:30 PM' },
        { day: 'Thu', time: '11:30 AM – 10:00 PM' },
        { day: 'Fri', time: '11:30 AM – 10:30 PM' },
        { day: 'Sat', time: '12:00 PM – 10:30 PM' },
        { day: 'Sun', time: '12:00 PM – 9:30 PM' }
      ],
      featured: true
    },
    {
      id: 'b-8',
      name: 'Osteria Luma',
      categoryId: 'restaurants',
      subcategory: 'Italian · Fresh Pasta',
      price: '$$$',
      priceLevel: 3,
      address: '332 N Franklin St',
      neighborhood: 'River North',
      city: 'Chicago, IL',
      distance: 5.5,
      phone: '(312) 555-0130',
      website: 'https://osterialuma.example.com',
      isOpen: true,
      todayHours: '4:30 PM – 10:30 PM',
      image: 'assets/images/biz-pasta.jpg',
      gallery: [
        'assets/images/biz-pasta.jpg',
        'assets/images/biz-pizza.jpg',
        'assets/images/hero-dining.jpg'
      ],
      description: 'Hand-rolled tagliatelle, cacio e pepe, truffle agnolotti, and an Italian aperitivo program inside a sleek brick-and-brass loft.',
      tags: ['Fine Dining', 'Private Room', 'Reservations', 'Wine List'],
      hours: [
        { day: 'Mon', time: '4:30 PM – 9:30 PM' },
        { day: 'Tue', time: '4:30 PM – 9:30 PM' },
        { day: 'Wed', time: '4:30 PM – 10:00 PM' },
        { day: 'Thu', time: '4:30 PM – 10:00 PM' },
        { day: 'Fri', time: '4:30 PM – 11:00 PM' },
        { day: 'Sat', time: '11:30 AM – 11:00 PM' },
        { day: 'Sun', time: '11:30 AM – 9:30 PM' }
      ],
      featured: false
    },
    {
      id: 'b-9',
      name: 'Golden Wheat Bakehouse',
      categoryId: 'coffee',
      subcategory: 'Artisan Bakery · Sourdough',
      price: '$',
      priceLevel: 1,
      address: '1044 Shattuck Ave',
      neighborhood: 'North Berkeley',
      city: 'Berkeley, CA',
      distance: 1.9,
      phone: '(510) 555-0182',
      website: 'https://goldenwheat.example.com',
      isOpen: true,
      todayHours: '7:00 AM – 4:00 PM',
      image: 'assets/images/biz-bakery.jpg',
      gallery: [
        'assets/images/biz-bakery.jpg',
        'assets/images/biz-coffee.jpg',
        'assets/images/biz-brunch.jpg'
      ],
      description: 'Stone-milled sourdough loaves, rustic fruit galettes, seasonal focaccia slabs, and velvety espresso served in a bustling morning bakehouse.',
      tags: ['Fresh Daily', 'Takeout', 'Whole Loaves', 'Local Flour'],
      hours: [
        { day: 'Mon', time: 'Closed' },
        { day: 'Tue', time: '7:00 AM – 4:00 PM' },
        { day: 'Wed', time: '7:00 AM – 4:00 PM' },
        { day: 'Thu', time: '7:00 AM – 4:00 PM' },
        { day: 'Fri', time: '7:00 AM – 4:30 PM' },
        { day: 'Sat', time: '7:30 AM – 4:30 PM' },
        { day: 'Sun', time: '7:30 AM – 3:00 PM' }
      ],
      featured: false
    },
    {
      id: 'b-10',
      name: 'Sunday Morning Table',
      categoryId: 'coffee',
      subcategory: 'Brunch Cafe · Espresso',
      price: '$$',
      priceLevel: 2,
      address: '620 Hayes St',
      neighborhood: 'Hayes Valley',
      city: 'San Francisco, CA',
      distance: 0.9,
      phone: '(415) 555-0114',
      website: 'https://sundaytable.example.com',
      isOpen: true,
      todayHours: '8:00 AM – 3:30 PM',
      image: 'assets/images/biz-brunch.jpg',
      gallery: [
        'assets/images/biz-brunch.jpg',
        'assets/images/biz-coffee.jpg',
        'assets/images/biz-bakery.jpg'
      ],
      description: 'Airy all-day brunch spot famous for sourdough avocado tartines, ricotta pancakes, cold brew tonics, and a leafy courtyard terrace.',
      tags: ['Weekend Brunch', 'Patio Seating', 'Kid Friendly', 'Waitlist'],
      hours: [
        { day: 'Mon', time: '8:00 AM – 3:00 PM' },
        { day: 'Tue', time: '8:00 AM – 3:00 PM' },
        { day: 'Wed', time: '8:00 AM – 3:00 PM' },
        { day: 'Thu', time: '8:00 AM – 3:30 PM' },
        { day: 'Fri', time: '8:00 AM – 3:30 PM' },
        { day: 'Sat', time: '8:00 AM – 4:00 PM' },
        { day: 'Sun', time: '8:00 AM – 4:00 PM' }
      ],
      featured: false
    },
    {
      id: 'b-11',
      name: 'Alder & Thread Mercantile',
      categoryId: 'shopping',
      subcategory: 'Boutique · Apparel & Goods',
      price: '$$',
      priceLevel: 2,
      address: '519 Valencia St',
      neighborhood: 'Mission District',
      city: 'San Francisco, CA',
      distance: 0.7,
      phone: '(415) 555-0166',
      website: 'https://alderthread.example.com',
      isOpen: true,
      todayHours: '11:00 AM – 7:00 PM',
      image: 'assets/images/biz-boutique.jpg',
      gallery: [
        'assets/images/biz-boutique.jpg',
        'assets/images/biz-bookstore.jpg',
        'assets/images/biz-home.jpg'
      ],
      description: 'Thoughtfully curated independent boutique featuring durable menswear and womenswear, ceramic homeware, small-batch apothecary, and gifts.',
      tags: ['Local Makers', 'Gift Wrapping', 'In-Store Pickup', 'Wheelchair Accessible'],
      hours: [
        { day: 'Mon', time: '11:00 AM – 7:00 PM' },
        { day: 'Tue', time: '11:00 AM – 7:00 PM' },
        { day: 'Wed', time: '11:00 AM – 7:00 PM' },
        { day: 'Thu', time: '11:00 AM – 7:30 PM' },
        { day: 'Fri', time: '11:00 AM – 8:00 PM' },
        { day: 'Sat', time: '10:30 AM – 8:00 PM' },
        { day: 'Sun', time: '11:00 AM – 6:00 PM' }
      ],
      featured: true
    },
    {
      id: 'b-12',
      name: 'Chapter House Books',
      categoryId: 'shopping',
      subcategory: 'Independent Bookstore',
      price: '$',
      priceLevel: 1,
      address: '2912 S Congress Ave',
      neighborhood: 'South Congress',
      city: 'Austin, TX',
      distance: 2.5,
      phone: '(512) 555-0109',
      website: 'https://chapterhouse.example.com',
      isOpen: true,
      todayHours: '9:30 AM – 9:00 PM',
      image: 'assets/images/biz-bookstore.jpg',
      gallery: [
        'assets/images/biz-bookstore.jpg',
        'assets/images/biz-coffee.jpg',
        'assets/images/biz-boutique.jpg'
      ],
      description: 'Floor-to-ceiling timber shelves stocked with fiction, architecture monographs, staff picks, rare used editions, and weekly author readings.',
      tags: ['Reading Lounge', 'Author Events', 'Staff Picks', 'Gift Cards'],
      hours: [
        { day: 'Mon', time: '9:30 AM – 8:30 PM' },
        { day: 'Tue', time: '9:30 AM – 8:30 PM' },
        { day: 'Wed', time: '9:30 AM – 9:00 PM' },
        { day: 'Thu', time: '9:30 AM – 9:00 PM' },
        { day: 'Fri', time: '9:30 AM – 9:30 PM' },
        { day: 'Sat', time: '10:00 AM – 9:30 PM' },
        { day: 'Sun', time: '10:00 AM – 7:00 PM' }
      ],
      featured: false
    },
    {
      id: 'b-13',
      name: 'The Harborview Grand Hotel',
      categoryId: 'hotels',
      subcategory: 'Boutique Hotel · Pool & Terrace',
      price: '$$$$',
      priceLevel: 4,
      address: '88 Embarcadero Blvd',
      neighborhood: 'Waterfront',
      city: 'San Francisco, CA',
      distance: 2.4,
      phone: '(415) 555-0190',
      website: 'https://harborviewgrand.example.com',
      isOpen: true,
      todayHours: 'Open 24 Hours',
      image: 'assets/images/biz-hotel.jpg',
      gallery: [
        'assets/images/biz-hotel.jpg',
        'assets/images/biz-hotel2.jpg',
        'assets/images/biz-cocktail.jpg'
      ],
      description: 'Airy coastal-inspired luxury hotel offering heated courtyard pools, rooftop cocktail lounge, bay-view suites, and complimentary morning bikes.',
      tags: ['Heated Pool', 'Rooftop Bar', 'Valet Parking', 'Free Wi-Fi', '24h Desk'],
      hours: [
        { day: 'Mon', time: 'Open 24 Hours' },
        { day: 'Tue', time: 'Open 24 Hours' },
        { day: 'Wed', time: 'Open 24 Hours' },
        { day: 'Thu', time: 'Open 24 Hours' },
        { day: 'Fri', time: 'Open 24 Hours' },
        { day: 'Sat', time: 'Open 24 Hours' },
        { day: 'Sun', time: 'Open 24 Hours' }
      ],
      featured: false
    },
    {
      id: 'b-14',
      name: 'The Mercer Loft Inn',
      categoryId: 'hotels',
      subcategory: 'Design Hotel · City Stay',
      price: '$$$',
      priceLevel: 3,
      address: '1410 1st Ave',
      neighborhood: 'Downtown',
      city: 'Seattle, WA',
      distance: 6.2,
      phone: '(206) 555-0148',
      website: 'https://mercerloft.example.com',
      isOpen: true,
      todayHours: 'Open 24 Hours',
      image: 'assets/images/biz-hotel2.jpg',
      gallery: [
        'assets/images/biz-hotel2.jpg',
        'assets/images/biz-hotel.jpg',
        'assets/images/biz-coffee.jpg'
      ],
      description: 'Contemporary urban hotel blending warm timber interiors, artisan mini-bars, rain showers, and a lobby espresso bar steps from the market.',
      tags: ['Pet Friendly', 'Business Lounge', 'Fitness Center', '24h Desk'],
      hours: [
        { day: 'Mon', time: 'Open 24 Hours' },
        { day: 'Tue', time: 'Open 24 Hours' },
        { day: 'Wed', time: 'Open 24 Hours' },
        { day: 'Thu', time: 'Open 24 Hours' },
        { day: 'Fri', time: 'Open 24 Hours' },
        { day: 'Sat', time: 'Open 24 Hours' },
        { day: 'Sun', time: 'Open 24 Hours' }
      ],
      featured: false
    },
    {
      id: 'b-15',
      name: 'Stillwater Botanical Spa',
      categoryId: 'beauty',
      subcategory: 'Day Spa · Massage & Facials',
      price: '$$$',
      priceLevel: 3,
      address: '2040 Chestnut St',
      neighborhood: 'Marina',
      city: 'San Francisco, CA',
      distance: 2.8,
      phone: '(415) 555-0133',
      website: 'https://stillwaterspa.example.com',
      isOpen: true,
      todayHours: '9:00 AM – 8:00 PM',
      image: 'assets/images/biz-spa.jpg',
      gallery: [
        'assets/images/biz-spa.jpg',
        'assets/images/biz-salon.jpg',
        'assets/images/biz-hotel.jpg'
      ],
      description: 'Restorative urban sanctuary offering eucalyptus steam rooms, deep-tissue aromatherapy massage, organic facials, and quiet herbal tea lounges.',
      tags: ['By Appointment', 'Couples Suites', 'Organic Skincare', 'Steam Room'],
      hours: [
        { day: 'Mon', time: '10:00 AM – 7:00 PM' },
        { day: 'Tue', time: '9:00 AM – 8:00 PM' },
        { day: 'Wed', time: '9:00 AM – 8:00 PM' },
        { day: 'Thu', time: '9:00 AM – 8:00 PM' },
        { day: 'Fri', time: '9:00 AM – 8:30 PM' },
        { day: 'Sat', time: '9:00 AM – 8:00 PM' },
        { day: 'Sun', time: '10:00 AM – 6:30 PM' }
      ],
      featured: false
    },
    {
      id: 'b-16',
      name: 'Studio Ligne Hair Salon',
      categoryId: 'beauty',
      subcategory: 'Hair Salon · Color & Cut',
      price: '$$',
      priceLevel: 2,
      address: '3815 Piedmont Ave',
      neighborhood: 'Piedmont Ave',
      city: 'Oakland, CA',
      distance: 3.1,
      phone: '(510) 555-0144',
      website: 'https://studioligne.example.com',
      isOpen: true,
      todayHours: '9:30 AM – 7:00 PM',
      image: 'assets/images/biz-salon.jpg',
      gallery: [
        'assets/images/biz-salon.jpg',
        'assets/images/biz-spa.jpg'
      ],
      description: 'Bright modern salon known for effortless precision cuts, dimensional balayage, ammonia-free gloss treatments, and warm consultative stylists.',
      tags: ['Online Booking', 'Balayage Experts', 'Clean Haircare', 'Complimentary Tea'],
      hours: [
        { day: 'Mon', time: 'Closed' },
        { day: 'Tue', time: '9:30 AM – 7:00 PM' },
        { day: 'Wed', time: '9:30 AM – 7:00 PM' },
        { day: 'Thu', time: '9:30 AM – 8:00 PM' },
        { day: 'Fri', time: '9:30 AM – 7:00 PM' },
        { day: 'Sat', time: '9:00 AM – 6:00 PM' },
        { day: 'Sun', time: '10:00 AM – 5:00 PM' }
      ],
      featured: false
    },
    {
      id: 'b-17',
      name: 'Hearthstone Kitchen & Remodel',
      categoryId: 'home',
      subcategory: 'Kitchen Renovation · Design',
      price: '$$$',
      priceLevel: 3,
      address: '1490 Market St, Suite 210',
      neighborhood: 'Civic Center',
      city: 'San Francisco, CA',
      distance: 1.4,
      phone: '(415) 555-0172',
      website: 'https://hearthstonehome.example.com',
      isOpen: true,
      todayHours: '8:30 AM – 6:00 PM',
      image: 'assets/images/biz-home.jpg',
      gallery: [
        'assets/images/biz-home.jpg',
        'assets/images/biz-boutique.jpg'
      ],
      description: 'Full-service residential remodeling team specializing in custom cabinetry, quartz countertops, lighting layouts, and transparent project timelines.',
      tags: ['Free Estimate', 'Licensed & Insured', '3D Design', '5-Year Warranty'],
      hours: [
        { day: 'Mon', time: '8:30 AM – 6:00 PM' },
        { day: 'Tue', time: '8:30 AM – 6:00 PM' },
        { day: 'Wed', time: '8:30 AM – 6:00 PM' },
        { day: 'Thu', time: '8:30 AM – 6:00 PM' },
        { day: 'Fri', time: '8:30 AM – 5:30 PM' },
        { day: 'Sat', time: '10:00 AM – 3:00 PM' },
        { day: 'Sun', time: 'Closed' }
      ],
      featured: false
    },
    {
      id: 'b-18',
      name: 'Ironworks Athletic Club',
      categoryId: 'fitness',
      subcategory: 'Gym · Strength & Conditioning',
      price: '$$',
      priceLevel: 2,
      address: '845 W Fulton Market',
      neighborhood: 'West Loop',
      city: 'Chicago, IL',
      distance: 4.8,
      phone: '(312) 555-0185',
      website: 'https://ironworksclub.example.com',
      isOpen: true,
      todayHours: '5:30 AM – 10:00 PM',
      image: 'assets/images/biz-gym.jpg',
      gallery: [
        'assets/images/biz-gym.jpg',
        'assets/images/biz-spa.jpg'
      ],
      description: 'Spacious training club equipped with competition squat racks, turf sled lanes, guided HIIT classes, cold plunge tubs, and expert coaches.',
      tags: ['Open Gym', 'Group Classes', 'Personal Training', 'Locker Showers'],
      hours: [
        { day: 'Mon', time: '5:30 AM – 10:00 PM' },
        { day: 'Tue', time: '5:30 AM – 10:00 PM' },
        { day: 'Wed', time: '5:30 AM – 10:00 PM' },
        { day: 'Thu', time: '5:30 AM – 10:00 PM' },
        { day: 'Fri', time: '5:30 AM – 9:30 PM' },
        { day: 'Sat', time: '7:00 AM – 8:00 PM' },
        { day: 'Sun', time: '7:30 AM – 7:00 PM' }
      ],
      featured: false
    },
    {
      id: 'b-19',
      name: 'Bayline Precision Auto Care',
      categoryId: 'auto',
      subcategory: 'Auto Repair · Diagnostics',
      price: '$$',
      priceLevel: 2,
      address: '2611 San Pablo Ave',
      neighborhood: 'West Berkeley',
      city: 'Berkeley, CA',
      distance: 3.7,
      phone: '(510) 555-0199',
      website: 'https://baylineauto.example.com',
      isOpen: false,
      todayHours: '8:00 AM – 5:30 PM',
      image: 'assets/images/biz-auto.jpg',
      gallery: [
        'assets/images/biz-auto.jpg'
      ],
      description: 'ASE-certified independent garage providing digital photo inspections, brake service, hybrid diagnostics, and honest upfront quotes.',
      tags: ['Digital Inspections', 'Hybrid Certified', 'Loaner Shuttle', 'Warranty'],
      hours: [
        { day: 'Mon', time: '8:00 AM – 5:30 PM' },
        { day: 'Tue', time: '8:00 AM – 5:30 PM' },
        { day: 'Wed', time: '8:00 AM – 5:30 PM' },
        { day: 'Thu', time: '8:00 AM – 5:30 PM' },
        { day: 'Fri', time: '8:00 AM – 5:00 PM' },
        { day: 'Sat', time: 'Closed' },
        { day: 'Sun', time: 'Closed' }
      ],
      featured: false
    },
    {
      id: 'b-20',
      name: 'Velvet Room Cocktail Bar',
      categoryId: 'restaurants',
      subcategory: 'Cocktail Lounge · Small Plates',
      price: '$$$',
      priceLevel: 3,
      address: '702 Congress Ave',
      neighborhood: 'Downtown',
      city: 'Austin, TX',
      distance: 2.3,
      phone: '(512) 555-0168',
      website: 'https://velvetroom.example.com',
      isOpen: true,
      todayHours: '5:00 PM – 1:00 AM',
      image: 'assets/images/biz-cocktail.jpg',
      gallery: [
        'assets/images/biz-cocktail.jpg',
        'assets/images/hero-dining.jpg',
        'assets/images/biz-tacos.jpg'
      ],
      description: 'Moody jewel-box cocktail bar pouring clarified classics, zero-proof botanical highballs, and crisp seasonal bites until late.',
      tags: ['Craft Cocktails', 'Mocktails', 'Late Night', 'Live Vinyl'],
      hours: [
        { day: 'Mon', time: 'Closed' },
        { day: 'Tue', time: '5:00 PM – 12:00 AM' },
        { day: 'Wed', time: '5:00 PM – 12:00 AM' },
        { day: 'Thu', time: '5:00 PM – 1:00 AM' },
        { day: 'Fri', time: '5:00 PM – 2:00 AM' },
        { day: 'Sat', time: '5:00 PM – 2:00 AM' },
        { day: 'Sun', time: '5:00 PM – 11:00 PM' }
      ],
      featured: false
    }
  ];

  /* ------------------------------------------------------------------------
     Default Demo Users (Passwords stored plainly for client-side demo ONLY)
     ------------------------------------------------------------------------ */
  const DEFAULT_USERS = [
    {
      id: 'u-demo',
      name: 'Alex Morgan',
      email: 'alex@spotly.demo',
      password: 'demo1234',
      city: 'San Francisco, CA',
      favoriteCategory: 'restaurants',
      bio: 'Weekend food explorer hunting down the best sourdough pizzas and neighborhood coffee roasters.',
      role: 'user',
      joinedAt: '2025-03-14',
      color: '#d32323'
    },
    {
      id: 'u-admin',
      name: 'Maya Patel',
      email: 'admin@spotly.demo',
      password: 'admin1234',
      city: 'San Francisco, CA',
      favoriteCategory: 'coffee',
      bio: 'Community manager keeping local reviews helpful, accurate, and trustworthy.',
      role: 'admin',
      joinedAt: '2024-11-02',
      color: '#1d4ed8'
    }
  ];

  /* ------------------------------------------------------------------------
     Initial Realistic Reviews Seed (linked to businesses)
     ------------------------------------------------------------------------ */
  const DEFAULT_REVIEWS = [
    {
      id: 'r-1', businessId: 'b-1', userId: 'u-demo', author: 'Alex Morgan', rating: 5,
      title: 'Best blistered crust in the Mission',
      text: 'The margherita and spicy soppressata pies came straight out of the oven with that airy charred rim. Warm lighting, attentive staff, and the tiramisu is a must-order.',
      visitDate: '2026-12-10', createdAt: '2026-12-12T18:30:00Z', helpful: 14, status: 'approved', photos: []
    },
    {
      id: 'r-2', businessId: 'b-1', userId: 'seed-1', author: 'Priya Nair', rating: 5,
      title: 'Handmade pasta stole the show',
      text: 'Came for pizza and fell in love with the lemon ricotta ravioli. Book a table ahead for Friday night because it fills up quickly.',
      visitDate: '2026-11-28', createdAt: '2026-11-30T11:20:00Z', helpful: 9, status: 'approved', photos: []
    },
    {
      id: 'r-3', businessId: 'b-1', userId: 'seed-2', author: 'David Kim', rating: 4,
      title: 'Lively atmosphere and great wine list',
      text: 'Solid spot for group dinners. Service slowed briefly during the 8pm rush, but the Sicilian white wine pairing made up for it.',
      visitDate: '2026-11-15', createdAt: '2026-11-16T09:10:00Z', helpful: 4, status: 'approved', photos: []
    },
    {
      id: 'r-4', businessId: 'b-2', userId: 'seed-3', author: 'Elena Brooks', rating: 5,
      title: 'Unforgettable 14-course omakase',
      text: 'Every single bite of nigiri was brushed cleanly and served at exact room temperature. The Hokkaido uni melted instantly.',
      visitDate: '2026-12-08', createdAt: '2026-12-09T15:00:00Z', helpful: 18, status: 'approved', photos: []
    },
    {
      id: 'r-5', businessId: 'b-2', userId: 'seed-4', author: 'Liam Ortiz', rating: 5,
      title: 'Worth every penny for special occasions',
      text: 'Quiet, focused hospitality from the chef himself. The sake flight complements the dry-aged fish brilliantly.',
      visitDate: '2026-11-21', createdAt: '2026-11-22T20:15:00Z', helpful: 11, status: 'approved', photos: []
    },
    {
      id: 'r-6', businessId: 'b-3', userId: 'u-demo', author: 'Alex Morgan', rating: 5,
      title: 'My daily morning ritual',
      text: 'Silky flat whites, reliably strong Wi-Fi, and cardamom buns that sell out by 10am. Sun streams right through the front windows.',
      visitDate: '2026-12-18', createdAt: '2026-12-19T08:45:00Z', helpful: 12, status: 'approved', photos: []
    },
    {
      id: 'r-7', businessId: 'b-3', userId: 'seed-5', author: 'Hannah Cho', rating: 4,
      title: 'Crisp pastries & friendly baristas',
      text: 'Only wish there were a few more outlets for laptop seating, otherwise the Ethiopian pour-over is phenomenal.',
      visitDate: '2026-12-03', createdAt: '2026-12-04T12:00:00Z', helpful: 6, status: 'approved', photos: []
    },
    {
      id: 'r-8', businessId: 'b-4', userId: 'seed-6', author: 'Marcus Bell', rating: 4,
      title: 'Crispy lace edges done right',
      text: 'Double smash burger with caramelized onions and seasoned fries hit the spot. Fast turnaround even with a line.',
      visitDate: '2026-12-01', createdAt: '2026-12-02T19:00:00Z', helpful: 5, status: 'approved', photos: []
    },
    {
      id: 'r-9', businessId: 'b-5', userId: 'seed-7', author: 'Sofia Reyes', rating: 5,
      title: 'Fresh tortillas make all the difference',
      text: 'The al pastor with charred pineapple and habanero crema is addictive. Grab a hibiscus agua fresca and sit out on the string-lit patio.',
      visitDate: '2026-12-14', createdAt: '2026-12-15T14:20:00Z', helpful: 16, status: 'approved', photos: []
    },
    {
      id: 'r-10', businessId: 'b-5', userId: 'seed-8', author: 'Noah Carter', rating: 4,
      title: 'Great late-night tacos',
      text: 'Generous portions and vibrant salsas. Parking nearby can be tight on Saturday nights so walk if you can.',
      visitDate: '2026-11-19', createdAt: '2026-11-20T22:10:00Z', helpful: 3, status: 'approved', photos: []
    },
    {
      id: 'r-11', businessId: 'b-6', userId: 'seed-9', author: 'Kenji Sato', rating: 4,
      title: 'Rich smoky broth for rainy evenings',
      text: 'The spicy miso bowl warmed me right up. Soft egg was cooked dead-on. Seating is cozy so expect a short wait.',
      visitDate: '2026-12-05', createdAt: '2026-12-06T18:00:00Z', helpful: 7, status: 'approved', photos: []
    },
    {
      id: 'r-12', businessId: 'b-7', userId: 'seed-10', author: 'Ananya Rao', rating: 5,
      title: 'Authentic spices & pillowy garlic naan',
      text: 'You can taste the freshly toasted cardamom and saffron in every dish. The lamb rogan josh and dal makhani are both incredible.',
      visitDate: '2026-12-11', createdAt: '2026-12-12T13:10:00Z', helpful: 15, status: 'approved', photos: []
    },
    {
      id: 'r-13', businessId: 'b-8', userId: 'seed-11', author: 'Claire Bennett', rating: 5,
      title: 'Gorgeous River North date night',
      text: 'The truffle agnolotti was silky and balanced, not overpowering. Loved the aperitivo spritz menu.',
      visitDate: '2026-11-27', createdAt: '2026-11-28T21:00:00Z', helpful: 8, status: 'approved', photos: []
    },
    {
      id: 'r-14', businessId: 'b-9', userId: 'seed-12', author: 'Samir Shah', rating: 5,
      title: 'Country sourdough worth the drive',
      text: 'Deeply caramelized crust with a tender open crumb. Picked up a warm pear galette too and it disappeared in minutes.',
      visitDate: '2026-12-09', createdAt: '2026-12-10T10:30:00Z', helpful: 10, status: 'approved', photos: []
    },
    {
      id: 'r-15', businessId: 'b-10', userId: 'seed-13', author: 'Rachel Green', rating: 4,
      title: 'Sun-drenched patio & lemon ricotta pancakes',
      text: 'Join the waitlist early on Sundays. Coffee tonic was super refreshing and staff kept our table spotless.',
      visitDate: '2026-11-24', createdAt: '2026-11-25T16:40:00Z', helpful: 5, status: 'approved', photos: []
    },
    {
      id: 'r-16', businessId: 'b-11', userId: 'seed-14', author: 'Jordan Lee', rating: 5,
      title: 'My go-to spot for thoughtful gifts',
      text: 'Amazing mix of Japanese stationery, locally thrown mugs, and crisp linen shirts. The team even wrapped everything beautifully.',
      visitDate: '2026-12-07', createdAt: '2026-12-08T17:15:00Z', helpful: 9, status: 'approved', photos: []
    },
    {
      id: 'r-17', businessId: 'b-12', userId: 'seed-15', author: 'Grace Park', rating: 5,
      title: 'Magical neighborhood bookshop',
      text: 'Every staff recommendation card felt written just for me. Could easily spend two peaceful hours browsing the design section.',
      visitDate: '2026-11-18', createdAt: '2026-11-19T14:50:00Z', helpful: 7, status: 'approved', photos: []
    },
    {
      id: 'r-18', businessId: 'b-13', userId: 'seed-16', author: 'Daniel Foster', rating: 5,
      title: 'Stunning heated courtyard & calm rooms',
      text: 'Loved waking up to waterfront light and borrowing the hotel cruiser bikes for a ride along the Embarcadero.',
      visitDate: '2026-11-29', createdAt: '2026-11-30T09:00:00Z', helpful: 13, status: 'approved', photos: []
    },
    {
      id: 'r-19', businessId: 'b-14', userId: 'seed-17', author: 'Olivia Turner', rating: 4,
      title: 'Stylish rooms close to everything',
      text: 'Quiet blackout shades and fantastic espresso downstairs. Walkable to the waterfront and great dinner options.',
      visitDate: '2026-12-02', createdAt: '2026-12-03T11:15:00Z', helpful: 4, status: 'approved', photos: []
    },
    {
      id: 'r-20', businessId: 'b-15', userId: 'seed-18', author: 'Lauren Hayes', rating: 5,
      title: 'Pure tranquility in the middle of the city',
      text: 'The eucalyptus steam room followed by a 90-minute botanical massage left me completely reset. Worth booking a weekday morning.',
      visitDate: '2026-12-13', createdAt: '2026-12-14T16:30:00Z', helpful: 11, status: 'approved', photos: []
    },
    {
      id: 'r-21', businessId: 'b-16', userId: 'seed-19', author: 'Meera Joshi', rating: 5,
      title: 'Best balayage I have ever had',
      text: 'Listened carefully to my maintenance goals and blended soft natural highlights that still look fresh two months later.',
      visitDate: '2026-11-20', createdAt: '2026-11-21T18:00:00Z', helpful: 6, status: 'approved', photos: []
    },
    {
      id: 'r-22', businessId: 'b-17', userId: 'seed-20', author: 'Kevin Morales', rating: 5,
      title: 'Finished our kitchen remodel on schedule',
      text: 'Clear weekly check-ins, honest allowances, and immaculate tile workmanship. Easily the smoothest contractor experience we have had.',
      visitDate: '2026-10-30', createdAt: '2026-11-02T10:00:00Z', helpful: 19, status: 'approved', photos: []
    },
    {
      id: 'r-23', businessId: 'b-18', userId: 'seed-21', author: 'Derek Shaw', rating: 4,
      title: 'Clean racks and great morning energy',
      text: 'Plenty of platforms so you never wait long, even at 6:30am. The cold plunge tub is a huge bonus.',
      visitDate: '2026-12-06', createdAt: '2026-12-07T07:45:00Z', helpful: 5, status: 'approved', photos: []
    },
    {
      id: 'r-24', businessId: 'b-19', userId: 'seed-22', author: 'Tessa Collins', rating: 5,
      title: 'Honest diagnostics with zero upselling',
      text: 'Sent me a clear photo report explaining what needed service now versus next year. Fair pricing and same-day turnaround.',
      visitDate: '2026-11-22', createdAt: '2026-11-23T17:10:00Z', helpful: 8, status: 'approved', photos: []
    },
    {
      id: 'r-25', businessId: 'b-20', userId: 'seed-23', author: 'Ethan Cruz', rating: 3,
      title: 'Incredible drinks, slightly loud on Fridays',
      text: 'Their clarified yuzu negroni is stellar, though the bass makes conversation tricky after 10pm. Great vibe earlier in the evening.',
      visitDate: '2026-12-16', createdAt: '2026-12-17T01:10:00Z', helpful: 3, status: 'flagged', photos: []
    }
  ];

  /* ------------------------------------------------------------------------
     SVG Icon Library (Crisp, uniform stroke style)
     ------------------------------------------------------------------------ */
  const ICONS = {
    logo: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.2c-4.14 0-7.5 3.31-7.5 7.4 0 5.14 6.53 11.49 6.8 11.76.4.37 1.01.37 1.4 0 .27-.27 6.8-6.62 6.8-11.76 0-4.09-3.36-7.4-7.5-7.4zm0 10.65-2.22 1.17.42-2.47-1.79-1.75 2.48-.36L12 7.2l1.11 2.24 2.48.36-1.79 1.75.42 2.47L12 12.85z"/></svg>`,
    search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>`,
    pin: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`,
    star: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.6l2.9 5.88 6.5.94-4.7 4.58 1.11 6.47L12 17.4l-5.81 3.07 1.11-6.47-4.7-4.58 6.5-.94L12 2.6z"/></svg>`,
    heart: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`,
    heartFill: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`,
    menu: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>`,
    utensils: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2M7 2v20M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>`,
    coffee: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 8h1a4 4 0 1 1 0 8h-1M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><line x1="6" y1="2" x2="6" y2="4"/><line x1="10" y1="2" x2="10" y2="4"/><line x1="14" y1="2" x2="14" y2="4"/></svg>`,
    bag: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>`,
    hotel: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2Z"/><path d="M9 16v6M15 16v6M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M8 10h.01"/></svg>`,
    spa: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`,
    home: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
    dumbbell: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 6.5h11M6.5 17.5h11M3 10v4M6 8v8M18 8v8M21 10v4"/></svg>`,
    wrench: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>`,
    tag: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z"/><path d="M7 7h.01"/></svg>`,
    check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
    phone: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`,
    globe: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`,
    clock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
    share: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>`,
    thumb: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 10v12M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z"/></svg>`,
    grid: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg>`,
    list: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>`,
    filter: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>`,
    shield: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
    camera: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>`,
    arrowRight: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>`
  };

  /* ------------------------------------------------------------------------
     localStorage Helpers & Initialization
     ------------------------------------------------------------------------ */
  function readJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      showToast('Storage quota reached. Try removing large uploaded images.', 'error');
      return false;
    }
  }

  function ensureSeeded() {
    if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
      writeJSON(STORAGE_KEYS.USERS, DEFAULT_USERS);
    }
    if (!localStorage.getItem(STORAGE_KEYS.REVIEWS)) {
      writeJSON(STORAGE_KEYS.REVIEWS, DEFAULT_REVIEWS);
    }
    if (!localStorage.getItem(STORAGE_KEYS.CATEGORIES)) {
      writeJSON(STORAGE_KEYS.CATEGORIES, DEFAULT_CATEGORIES);
    }
    if (!localStorage.getItem(STORAGE_KEYS.FAVORITES)) {
      writeJSON(STORAGE_KEYS.FAVORITES, ['b-1', 'b-3', 'b-11']);
    }
    if (!localStorage.getItem(STORAGE_KEYS.HELPFUL)) {
      writeJSON(STORAGE_KEYS.HELPFUL, []);
    }
  }

  ensureSeeded();

  /* ------------------------------------------------------------------------
     Getters & Mutators
     ------------------------------------------------------------------------ */
  function getCategories() {
    return readJSON(STORAGE_KEYS.CATEGORIES, DEFAULT_CATEGORIES);
  }

  function saveCategories(list) {
    return writeJSON(STORAGE_KEYS.CATEGORIES, list);
  }

  function getCategoryById(id) {
    return getCategories().find(c => c.id === id) || { id, name: id, icon: 'tag', description: '' };
  }

  function getUsers() {
    return readJSON(STORAGE_KEYS.USERS, DEFAULT_USERS);
  }

  function saveUsers(list) {
    return writeJSON(STORAGE_KEYS.USERS, list);
  }

  function getCurrentUser() {
    const session = readJSON(STORAGE_KEYS.SESSION, null);
    if (!session || !session.userId) return null;
    return getUsers().find(u => u.id === session.userId) || null;
  }

  function setSession(userId) {
    if (!userId) {
      localStorage.removeItem(STORAGE_KEYS.SESSION);
    } else {
      writeJSON(STORAGE_KEYS.SESSION, { userId, loggedInAt: new Date().toISOString() });
    }
  }

  function getReviews(includeFlagged = false) {
    const all = readJSON(STORAGE_KEYS.REVIEWS, DEFAULT_REVIEWS);
    return includeFlagged ? all : all.filter(r => r.status !== 'flagged');
  }

  function getAllReviewsRaw() {
    return readJSON(STORAGE_KEYS.REVIEWS, DEFAULT_REVIEWS);
  }

  function saveReviews(list) {
    return writeJSON(STORAGE_KEYS.REVIEWS, list);
  }

  function getFavorites() {
    return readJSON(STORAGE_KEYS.FAVORITES, []);
  }

  function isFavorite(businessId) {
    return getFavorites().includes(businessId);
  }

  function toggleFavorite(businessId) {
    const list = getFavorites();
    const idx = list.indexOf(businessId);
    let saved = false;
    if (idx >= 0) {
      list.splice(idx, 1);
      showToast('Removed from Favorites');
    } else {
      list.push(businessId);
      saved = true;
      showToast('Saved to Favorites!', 'success');
    }
    writeJSON(STORAGE_KEYS.FAVORITES, list);
    updateFavoritesBadge();
    return saved;
  }

  function getHelpfulVotes() {
    return readJSON(STORAGE_KEYS.HELPFUL, []);
  }

  function toggleHelpful(reviewId) {
    const votes = getHelpfulVotes();
    const reviews = getAllReviewsRaw();
    const review = reviews.find(r => r.id === reviewId);
    if (!review) return null;
    const idx = votes.indexOf(reviewId);
    let active = false;
    if (idx >= 0) {
      votes.splice(idx, 1);
      review.helpful = Math.max(0, (review.helpful || 0) - 1);
    } else {
      votes.push(reviewId);
      review.helpful = (review.helpful || 0) + 1;
      active = true;
    }
    writeJSON(STORAGE_KEYS.HELPFUL, votes);
    saveReviews(reviews);
    return { active, count: review.helpful };
  }

  function getBusinessById(id) {
    return BUSINESSES.find(b => b.id === id) || null;
  }

  function getBusinessStats(businessId) {
    const revs = getReviews(false).filter(r => r.businessId === businessId);
    if (!revs.length) return { avg: 0, count: 0, breakdown: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 } };
    const breakdown = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    let sum = 0;
    revs.forEach(r => {
      const val = Math.min(5, Math.max(1, Math.round(Number(r.rating) || 0)));
      sum += Number(r.rating) || 0;
      breakdown[val] = (breakdown[val] || 0) + 1;
    });
    return {
      avg: Math.round((sum / revs.length) * 10) / 10,
      count: revs.length,
      breakdown
    };
  }

  function getBusinessesWithStats() {
    return BUSINESSES.map(b => {
      const stats = getBusinessStats(b.id);
      const cat = getCategoryById(b.categoryId);
      return {
        ...b,
        categoryName: cat.name,
        rating: stats.avg,
        reviewCount: stats.count
      };
    });
  }

  /* ------------------------------------------------------------------------
     Safe Formatting Helpers
     ------------------------------------------------------------------------ */
  function escapeHTML(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getInitials(name) {
    const parts = String(name || 'U').trim().split(/\s+/);
    return (parts[0]?.[0] || '') + (parts[1]?.[0] || parts[0]?.[1] || '');
  }

  function formatDate(isoStr) {
    if (!isoStr) return '';
    const d = new Date(isoStr);
    if (isNaN(d)) return isoStr;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  function renderStars(rating, size = '') {
    const r = Number(rating) || 0;
    const tone = r >= 4.5 ? 5 : r >= 3.5 ? 4 : r >= 2.5 ? 3 : r >= 1.5 ? 2 : 1;
    let html = `<span class="rating-stars rating-${tone}" aria-label="${r.toFixed(1)} out of 5 stars">`;
    for (let i = 1; i <= 5; i++) {
      let cls = '';
      if (r >= i - 0.25) cls = 'filled';
      else if (r >= i - 0.75) cls = 'half';
      html += `<span class="star-tile ${size} ${cls}">${ICONS.star}</span>`;
    }
    html += `</span>`;
    return html;
  }

  function getCategoryIcon(iconKey) {
    return ICONS[iconKey] || ICONS.tag;
  }

  /* ------------------------------------------------------------------------
     Toast Notifications
     ------------------------------------------------------------------------ */
  function showToast(message, type = 'default') {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = `toast ${type !== 'default' ? `toast-${type}` : ''}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      toast.style.transition = 'opacity 0.2s, transform 0.2s';
      setTimeout(() => toast.remove(), 220);
    }, 2800);
  }

  /* ------------------------------------------------------------------------
     Accessible Modal & Lightbox Helpers
     ------------------------------------------------------------------------ */
  function openModal(title, bodyHTML, onMount) {
    closeModal();
    const backdrop = document.createElement('div');
    backdrop.id = 'spotly-modal';
    backdrop.className = 'modal-backdrop open';
    backdrop.innerHTML = `
      <div class="modal-box" role="dialog" aria-modal="true" aria-label="${escapeHTML(title)}">
        <div class="modal-head">
          <h3>${escapeHTML(title)}</h3>
          <button type="button" class="modal-close" aria-label="Close modal">&times;</button>
        </div>
        <div class="modal-body">${bodyHTML}</div>
      </div>
    `;
    document.body.appendChild(backdrop);
    backdrop.querySelector('.modal-close').addEventListener('click', closeModal);
    backdrop.addEventListener('click', e => {
      if (e.target === backdrop) closeModal();
    });
    if (typeof onMount === 'function') onMount(backdrop);
  }

  function closeModal() {
    const existing = document.getElementById('spotly-modal');
    if (existing) existing.remove();
  }

  let lightboxImages = [];
  let lightboxIndex = 0;

  function openLightbox(images, startIndex = 0, caption = '') {
    lightboxImages = Array.isArray(images) ? images : [images];
    lightboxIndex = Math.max(0, Math.min(startIndex, lightboxImages.length - 1));
    let el = document.getElementById('spotly-lightbox');
    if (!el) {
      el = document.createElement('div');
      el.id = 'spotly-lightbox';
      el.className = 'lightbox';
      el.innerHTML = `
        <button class="lightbox-close" type="button" aria-label="Close image preview">&times;</button>
        <button class="lightbox-nav prev" type="button" aria-label="Previous image">&#8249;</button>
        <img src="" alt="Preview photo">
        <button class="lightbox-nav next" type="button" aria-label="Next image">&#8250;</button>
        <div class="lightbox-caption"></div>
      `;
      document.body.appendChild(el);
      el.querySelector('.lightbox-close').addEventListener('click', closeLightbox);
      el.querySelector('.prev').addEventListener('click', () => stepLightbox(-1));
      el.querySelector('.next').addEventListener('click', () => stepLightbox(1));
      el.addEventListener('click', e => {
        if (e.target === el) closeLightbox();
      });
    }
    el.dataset.caption = caption;
    updateLightbox();
    el.classList.add('open');
  }

  function stepLightbox(delta) {
    if (!lightboxImages.length) return;
    lightboxIndex = (lightboxIndex + delta + lightboxImages.length) % lightboxImages.length;
    updateLightbox();
  }

  function updateLightbox() {
    const el = document.getElementById('spotly-lightbox');
    if (!el) return;
    el.querySelector('img').src = lightboxImages[lightboxIndex];
    const showNav = lightboxImages.length > 1;
    el.querySelector('.prev').style.display = showNav ? 'flex' : 'none';
    el.querySelector('.next').style.display = showNav ? 'flex' : 'none';
    const baseCap = el.dataset.caption ? `${el.dataset.caption} · ` : '';
    el.querySelector('.lightbox-caption').textContent = `${baseCap}${lightboxIndex + 1} / ${lightboxImages.length}`;
  }

  function closeLightbox() {
    const el = document.getElementById('spotly-lightbox');
    if (el) el.classList.remove('open');
  }

  document.addEventListener('keydown', e => {
    const lb = document.getElementById('spotly-lightbox');
    if (lb && lb.classList.contains('open')) {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') stepLightbox(1);
      if (e.key === 'ArrowLeft') stepLightbox(-1);
      return;
    }
    if (e.key === 'Escape') closeModal();
  });

  /* ------------------------------------------------------------------------
     Shared Header, Mobile Drawer & Footer Rendering
     ------------------------------------------------------------------------ */
  function renderHeader() {
    const header = document.getElementById('site-header');
    if (!header) return;

    const isHero = header.dataset.variant === 'hero';
    const activePage = header.dataset.active || '';
    const params = new URLSearchParams(window.location.search);
    const qVal = params.get('q') || '';
    const locVal = params.get('loc') || '';
    const user = getCurrentUser();
    const favCount = getFavorites().length;

    const searchFormHTML = isHero ? '' : `
      <form class="header-search" id="header-search-form" action="search.html" method="GET" role="search">
        <div class="search-field">
          <input type="text" name="q" placeholder="Tacos, coffee, spas..." value="${escapeHTML(qVal)}" aria-label="What are you looking for?">
        </div>
        <div class="search-field">
          <input type="text" name="loc" placeholder="San Francisco, Austin..." value="${escapeHTML(locVal)}" aria-label="Location">
        </div>
        <button type="submit" class="search-submit" aria-label="Search">${ICONS.search}</button>
      </form>
    `;

    const authHTML = user ? `
      <div class="user-menu">
        <button type="button" class="user-menu-btn" id="user-menu-btn" aria-expanded="false">
          <span class="avatar" style="background:${escapeHTML(user.color || '#d32323')}">${escapeHTML(getInitials(user.name))}</span>
          <span>${escapeHTML(user.name.split(' ')[0])}</span>
        </button>
        <div class="user-dropdown" id="user-dropdown">
          <div class="dropdown-header">
            <strong>${escapeHTML(user.name)}</strong>
            <span>${escapeHTML(user.email)}</span>
          </div>
          <a href="profile.html" class="dropdown-item">Dashboard &amp; Profile</a>
          <a href="profile.html?tab=reviews" class="dropdown-item">My Reviews</a>
          <a href="profile.html?tab=favorites" class="dropdown-item">Saved Favorites</a>
          ${user.role === 'admin' ? `<a href="admin.html" class="dropdown-item">Admin Dashboard</a>` : ''}
          <div class="dropdown-divider"></div>
          <button type="button" class="dropdown-item danger" id="logout-btn">Log Out</button>
        </div>
      </div>
    ` : `
      <a href="login.html" class="btn btn-outline btn-sm">Log In</a>
      <a href="register.html" class="btn btn-primary btn-sm">Sign Up</a>
    `;

    header.className = `site-header ${isHero ? 'header-hero' : ''}`;
    header.innerHTML = `
      <div class="container header-inner">
        <a href="index.html" class="brand" aria-label="Spotly Home">
          <span class="brand-mark">${ICONS.logo}</span>
          <span class="brand-text">spot<span>ly</span></span>
        </a>
        ${searchFormHTML}
        <nav class="header-nav" aria-label="Primary navigation">
          <a href="search.html" class="nav-link ${activePage === 'search' ? 'active' : ''}">Explore</a>
          <a href="business.html?id=b-1#write-review" class="nav-link">Write a Review</a>
          <a href="profile.html?tab=favorites" class="nav-link ${activePage === 'profile' ? 'active' : ''}">
            Favorites <span class="nav-badge" data-fav-badge>${favCount}</span>
          </a>
          <a href="admin.html" class="nav-link ${activePage === 'admin' ? 'active' : ''}">Admin</a>
        </nav>
        <div class="header-auth">${authHTML}</div>
        <button type="button" class="mobile-menu-btn" id="mobile-menu-btn" aria-label="Open menu">${ICONS.menu}</button>
      </div>
    `;

    // Build mobile drawer
    let drawer = document.getElementById('mobile-drawer');
    if (drawer) drawer.remove();
    drawer = document.createElement('div');
    drawer.id = 'mobile-drawer';
    drawer.className = 'mobile-drawer';
    drawer.innerHTML = `
      <div class="mobile-drawer-panel">
        <div class="mobile-drawer-head">
          <a href="index.html" class="brand"><span class="brand-mark">${ICONS.logo}</span><span class="brand-text">spot<span>ly</span></span></a>
          <button type="button" class="modal-close" id="mobile-drawer-close" aria-label="Close menu">&times;</button>
        </div>
        <form action="search.html" method="GET" style="display:flex;flex-direction:column;gap:8px;">
          <input class="form-control" type="text" name="q" placeholder="What are you looking for?" value="${escapeHTML(qVal)}">
          <input class="form-control" type="text" name="loc" placeholder="Location" value="${escapeHTML(locVal)}">
          <button class="btn btn-primary" type="submit">Search</button>
        </form>
        <div class="dropdown-divider"></div>
        <a href="index.html" class="dropdown-item">Home</a>
        <a href="search.html" class="dropdown-item">Explore Businesses</a>
        <a href="business.html?id=b-1#write-review" class="dropdown-item">Write a Review</a>
        <a href="profile.html?tab=favorites" class="dropdown-item">Saved Favorites (${favCount})</a>
        <a href="admin.html" class="dropdown-item">Admin Dashboard</a>
        <div class="dropdown-divider"></div>
        ${user ? `
          <a href="profile.html" class="btn btn-outline">My Dashboard (${escapeHTML(user.name.split(' ')[0])})</a>
          <button type="button" class="btn btn-danger" id="mobile-logout-btn">Log Out</button>
        ` : `
          <a href="login.html" class="btn btn-outline">Log In</a>
          <a href="register.html" class="btn btn-primary">Sign Up</a>
        `}
      </div>
    `;
    document.body.appendChild(drawer);

    // Wire events
    const menuBtn = header.querySelector('#user-menu-btn');
    const dropdown = header.querySelector('#user-dropdown');
    if (menuBtn && dropdown) {
      menuBtn.addEventListener('click', e => {
        e.stopPropagation();
        const open = dropdown.classList.toggle('open');
        menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      document.addEventListener('click', () => dropdown.classList.remove('open'));
    }

    const doLogout = () => {
      setSession(null);
      showToast('You have been logged out.');
      renderHeader();
      if (window.location.pathname.endsWith('profile.html')) {
        window.location.href = 'index.html';
      }
    };
    header.querySelector('#logout-btn')?.addEventListener('click', doLogout);
    drawer.querySelector('#mobile-logout-btn')?.addEventListener('click', doLogout);

    header.querySelector('#mobile-menu-btn')?.addEventListener('click', () => drawer.classList.add('open'));
    drawer.querySelector('#mobile-drawer-close')?.addEventListener('click', () => drawer.classList.remove('open'));
    drawer.addEventListener('click', e => {
      if (e.target === drawer) drawer.classList.remove('open');
    });

    if (isHero) {
      const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 36);
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }
  }

  function updateFavoritesBadge() {
    const count = getFavorites().length;
    document.querySelectorAll('[data-fav-badge]').forEach(el => {
      el.textContent = count;
    });
  }

  function renderFooter() {
    const footer = document.getElementById('site-footer');
    if (!footer) return;
    footer.className = 'site-footer';
    footer.innerHTML = `
      <div class="container">
        <div class="footer-grid">
          <div class="footer-brand">
            <a href="index.html" class="brand">
              <span class="brand-mark">${ICONS.logo}</span>
              <span class="brand-text">spot<span>ly</span></span>
            </a>
            <p>Discover trusted restaurants, cafes, boutiques, hotels, and neighborhood services backed by real community reviews.</p>
          </div>
          <div class="footer-col">
            <h4>Discover</h4>
            <ul>
              <li><a href="search.html?cat=restaurants">Restaurants</a></li>
              <li><a href="search.html?cat=coffee">Coffee &amp; Tea</a></li>
              <li><a href="search.html?cat=shopping">Shopping</a></li>
              <li><a href="search.html?cat=hotels">Hotels &amp; Stays</a></li>
              <li><a href="search.html?cat=beauty">Beauty &amp; Spas</a></li>
            </ul>
          </div>
          <div class="footer-col">
            <h4>Account</h4>
            <ul>
              <li><a href="login.html">Log In</a></li>
              <li><a href="register.html">Create Account</a></li>
              <li><a href="profile.html">My Dashboard</a></li>
              <li><a href="profile.html?tab=reviews">My Reviews</a></li>
              <li><a href="profile.html?tab=favorites">Saved Favorites</a></li>
            </ul>
          </div>
          <div class="footer-col">
            <h4>Platform</h4>
            <ul>
              <li><a href="search.html">Browse All Businesses</a></li>
              <li><a href="business.html?id=b-1#write-review">Write a Review</a></li>
              <li><a href="admin.html">Admin Dashboard</a></li>
              <li><a href="search.html?cat=home">Home Services</a></li>
              <li><a href="search.html?cat=auto">Auto Services</a></li>
            </ul>
          </div>
        </div>
        <div class="footer-bottom">
          <span>&copy; 2026 Spotly Local Discovery. Built with pure HTML5, CSS3 &amp; JavaScript.</span>
          <span>Demo data persisted locally in your browser via localStorage.</span>
        </div>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     Shared Business Card Template
     ------------------------------------------------------------------------ */
  function createBusinessCardHTML(biz, variant = 'grid') {
    const saved = isFavorite(biz.id);
    const openBadge = biz.isOpen
      ? `<span class="badge badge-open">Open Now</span>`
      : `<span class="badge badge-closed">Closed</span>`;

    const tagsHTML = variant === 'row' && biz.tags?.length
      ? `<div class="biz-tags">${biz.tags.slice(0, 4).map(t => `<span class="biz-tag">${escapeHTML(t)}</span>`).join('')}</div>`
      : '';

    return `
      <article class="${variant === 'row' ? 'biz-row-card' : 'biz-card'}" data-biz-id="${escapeHTML(biz.id)}">
        <div class="biz-card-media">
          <a href="business.html?id=${encodeURIComponent(biz.id)}">
            <img src="${escapeHTML(biz.image)}" alt="${escapeHTML(biz.name)}" loading="lazy">
          </a>
          <span class="biz-card-cat">${escapeHTML(biz.categoryName || getCategoryById(biz.categoryId).name)}</span>
          <button type="button" class="fav-btn ${saved ? 'active' : ''}" data-toggle-fav="${escapeHTML(biz.id)}" aria-label="${saved ? 'Remove from favorites' : 'Save to favorites'}">
            ${saved ? ICONS.heartFill : ICONS.heart}
          </button>
        </div>
        <div class="biz-card-body">
          <div class="biz-card-top">
            <a href="business.html?id=${encodeURIComponent(biz.id)}" class="biz-card-title">${escapeHTML(biz.name)}</a>
            <span class="biz-price">${escapeHTML(biz.price)}</span>
          </div>
          <div class="rating-meta">
            ${renderStars(biz.rating, 'sm')}
            <span class="rating-score">${biz.reviewCount ? biz.rating.toFixed(1) : 'New'}</span>
            <span class="rating-count">(${biz.reviewCount} ${biz.reviewCount === 1 ? 'review' : 'reviews'})</span>
          </div>
          <div class="biz-card-meta">
            <span>${escapeHTML(biz.neighborhood)}, ${escapeHTML(biz.city)}</span>
            <span>&middot;</span>
            <span>${biz.distance.toFixed(1)} mi</span>
            ${openBadge}
          </div>
          <p class="biz-card-desc">${escapeHTML(biz.description)}</p>
          ${tagsHTML}
          <div class="biz-card-footer">
            <span>${escapeHTML(biz.address)}</span>
            <a href="business.html?id=${encodeURIComponent(biz.id)}" style="color:var(--red);font-weight:700;">View Details &rarr;</a>
          </div>
        </div>
      </article>
    `;
  }

  function bindFavoriteButtons(scope = document) {
    scope.querySelectorAll('[data-toggle-fav]').forEach(btn => {
      if (btn.dataset.favBound) return;
      btn.dataset.favBound = 'true';
      btn.addEventListener('click', e => {
        e.preventDefault();
        e.stopPropagation();
        const bizId = btn.dataset.toggleFav;
        const nowSaved = toggleFavorite(bizId);
        // Sync all matching buttons on the page
        document.querySelectorAll(`[data-toggle-fav="${bizId}"]`).forEach(el => {
          el.classList.toggle('active', nowSaved);
          el.classList.toggle('is-saved', nowSaved);
          if (el.classList.contains('fav-btn')) {
            el.innerHTML = nowSaved ? ICONS.heartFill : ICONS.heart;
            el.setAttribute('aria-label', nowSaved ? 'Remove from favorites' : 'Save to favorites');
          }
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     Home Page Initialization (index.html)
     ------------------------------------------------------------------------ */
  function initHomePage() {
    const allBiz = getBusinessesWithStats();
    const categories = getCategories();

    // Populate live stats
    const statBiz = document.getElementById('stat-businesses');
    const statRev = document.getElementById('stat-reviews');
    const statCat = document.getElementById('stat-categories');
    if (statBiz) statBiz.textContent = allBiz.length + '+';
    if (statRev) statRev.textContent = getReviews(false).length;
    if (statCat) statCat.textContent = categories.length;

    // Categories Grid
    const catGrid = document.getElementById('home-categories-grid');
    if (catGrid) {
      catGrid.innerHTML = categories.map(cat => {
        const count = allBiz.filter(b => b.categoryId === cat.id).length;
        return `
          <a href="search.html?cat=${encodeURIComponent(cat.id)}" class="category-card">
            <div class="category-icon">${getCategoryIcon(cat.icon)}</div>
            <h3>${escapeHTML(cat.name)}</h3>
            <span>${count} ${count === 1 ? 'listing' : 'listings'}</span>
          </a>
        `;
      }).join('');
    }

    // Popular Businesses (highest review count + featured)
    const popularGrid = document.getElementById('home-popular-grid');
    if (popularGrid) {
      const popular = [...allBiz]
        .sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || b.reviewCount - a.reviewCount || b.rating - a.rating)
        .slice(0, 6);
      popularGrid.innerHTML = popular.map(b => createBusinessCardHTML(b, 'grid')).join('');
      bindFavoriteButtons(popularGrid);
    }

    // Recommended Highest Rated (different slice prioritizing rating & non-food diversity)
    const recGrid = document.getElementById('home-recommended-grid');
    if (recGrid) {
      const recommended = [...allBiz]
        .filter(b => !['b-1', 'b-2', 'b-3', 'b-5', 'b-7', 'b-11'].includes(b.id))
        .sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount)
        .slice(0, 3);
      recGrid.innerHTML = recommended.map(b => createBusinessCardHTML(b, 'grid')).join('');
      bindFavoriteButtons(recGrid);
    }

    // Recent Community Activity (Reviews)
    const activityGrid = document.getElementById('home-activity-grid');
    if (activityGrid) {
      const recent = [...getReviews(false)]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 3);
      activityGrid.innerHTML = recent.map(r => {
        const biz = getBusinessById(r.businessId);
        return `
          <article class="activity-card">
            <div class="activity-author">
              <span class="avatar">${escapeHTML(getInitials(r.author))}</span>
              <div>
                <strong>${escapeHTML(r.author)}</strong>
                <span>${formatDate(r.createdAt)}</span>
              </div>
            </div>
            ${biz ? `<a href="business.html?id=${encodeURIComponent(biz.id)}" class="activity-biz">${escapeHTML(biz.name)}</a>` : ''}
            <div class="rating-meta">${renderStars(r.rating, 'sm')}</div>
            <p class="activity-text">"${escapeHTML(r.text)}"</p>
          </article>
        `;
      }).join('');
    }
  }

  /* ------------------------------------------------------------------------
     Auto Boot Shared Chrome on DOMContentLoaded
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', () => {
    renderHeader();
    renderFooter();
    if (document.body.dataset.page === 'home') {
      initHomePage();
    }
  });

  return {
    STORAGE_KEYS,
    ICONS,
    BUSINESSES,
    getCategories,
    saveCategories,
    getCategoryById,
    getCategoryIcon,
    getUsers,
    saveUsers,
    getCurrentUser,
    setSession,
    getReviews,
    getAllReviewsRaw,
    saveReviews,
    getFavorites,
    isFavorite,
    toggleFavorite,
    getHelpfulVotes,
    toggleHelpful,
    getBusinessById,
    getBusinessStats,
    getBusinessesWithStats,
    escapeHTML,
    getInitials,
    formatDate,
    renderStars,
    showToast,
    openModal,
    closeModal,
    openLightbox,
    renderHeader,
    updateFavoritesBadge,
    createBusinessCardHTML,
    bindFavoriteButtons
  };
})();
