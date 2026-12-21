// All menu and listing content lives here so it is easy to edit.
// art: emoji shown on the card, bg: card art background.

export const food = {
  'Chaat & Street': [
    { name: 'Pani Puri', desc: '6 pieces, tangy, sweet and spicy water', price: 60, art: '🫓', bg: '#ffd43b', veg: true },
    { name: 'Aloo Tikki Chaat', desc: 'With curd, chutney and sev', price: 90, art: '🥔', bg: '#ffa94d', veg: true },
    { name: 'Pav Bhaji', desc: 'Loaded with butter, 2 pav', price: 140, art: '🍛', bg: '#ff8787', veg: true },
    { name: 'Vada Pav', desc: 'Dry garlic chutney', price: 50, art: '🍔', bg: '#ffc078', veg: true },
    { name: 'Samosa (2)', desc: 'With tamarind chutney', price: 40, art: '🥟', bg: '#e9c46a', veg: true },
  ],
  'Maggi & Pasta': [
    { name: 'Masala Maggi', desc: 'House special spices', price: 80, art: '🍜', bg: '#ffe066', veg: true },
    { name: 'Cheese Maggi', desc: 'Double cheese', price: 110, art: '🧀', bg: '#ffd43b', veg: true },
    { name: 'Tandoori Maggi', desc: 'Smoky tandoori flavour', price: 120, art: '🔥', bg: '#ff922b', veg: true },
    { name: 'White Sauce Pasta', desc: 'Creamy, with herbs', price: 170, art: '🍝', bg: '#fff3bf', veg: true },
    { name: 'Arrabbiata Pasta', desc: 'Tomato and chilli', price: 160, art: '🍅', bg: '#ff8787', veg: true },
  ],
  'Sandwiches & Burgers': [
    { name: 'Bombay Sandwich', desc: 'Green chutney, veggies', price: 100, art: '🥪', bg: '#8ce99a', veg: true },
    { name: 'Paneer Tikka Grill', desc: 'Grilled and cheesy', price: 150, art: '🧈', bg: '#ffc078', veg: true },
    { name: 'Aloo Tikki Burger', desc: 'Classic desi burger', price: 110, art: '🍔', bg: '#ffa94d', veg: true },
    { name: 'Crispy Chicken Burger', desc: 'Spicy mayo', price: 170, art: '🍗', bg: '#ff922b', veg: false },
  ],
  'Momos & Chinese': [
    { name: 'Veg Steam Momos', desc: '8 pieces, red chutney', price: 100, art: '🥟', bg: '#e7f5ff', veg: true },
    { name: 'Tandoori Momos', desc: 'Roasted in the tandoor', price: 150, art: '🔥', bg: '#ffa8a8', veg: true },
    { name: 'Chicken Momos', desc: '8 pieces', price: 140, art: '🥟', bg: '#ffd8a8', veg: false },
    { name: 'Hakka Noodles', desc: 'Wok tossed', price: 140, art: '🍜', bg: '#ffec99', veg: true },
    { name: 'Chilli Potato', desc: 'Honey chilli', price: 130, art: '🍟', bg: '#ff8787', veg: true },
  ],
  'Pizza & Fries': [
    { name: 'Margherita 8"', desc: 'Cheese and basil', price: 199, art: '🍕', bg: '#ffa94d', veg: true },
    { name: 'Paneer Makhani 8"', desc: 'Desi twist', price: 249, art: '🍕', bg: '#ff922b', veg: true },
    { name: 'Peri Peri Fries', desc: 'Crispy and spicy', price: 110, art: '🍟', bg: '#ffd43b', veg: true },
    { name: 'Loaded Nachos', desc: 'Cheese sauce, salsa', price: 160, art: '🌮', bg: '#ffe066', veg: true },
  ],
  'Desserts': [
    { name: 'Sizzling Brownie', desc: 'Hot brownie, cold ice cream', price: 170, art: '🍫', bg: '#d0bfff', veg: true },
    { name: 'Gulab Jamun (2)', desc: 'Served hot', price: 60, art: '🍡', bg: '#ffc9c9', veg: true },
    { name: 'Matka Kulfi', desc: 'Saffron pistachio', price: 80, art: '🍨', bg: '#fff3bf', veg: true },
    { name: 'Nutella Waffle', desc: 'Chocolate sauce', price: 180, art: '🧇', bg: '#ffd8a8', veg: true },
  ],
};

export const chai = {
  'Chai': [
    { name: 'Kulhad Chai', desc: 'With the aroma of clay', price: 30, art: '🏺' },
    { name: 'Masala Chai', desc: 'Clove, cardamom, cinnamon', price: 25, art: '☕' },
    { name: 'Ginger Chai', desc: 'Strong ginger', price: 25, art: '🫚' },
    { name: 'Cardamom Chai', desc: 'Light and fragrant', price: 25, art: '🌿' },
    { name: 'Tandoori Chai', desc: 'Smoky, in a hot kulhad', price: 50, art: '🔥' },
    { name: 'Irani Chai', desc: 'Creamy, with bun maska', price: 60, art: '🥛' },
    { name: 'Jaggery Chai', desc: 'Jaggery instead of sugar', price: 35, art: '🟫' },
    { name: 'Lemon Green Tea', desc: 'Honey and lemon', price: 50, art: '🍋' },
  ],
  'Coffee': [
    { name: 'Filter Coffee', desc: 'South Indian decoction', price: 50, art: '☕' },
    { name: 'Cappuccino', desc: 'Frothy milk', price: 120, art: '☕' },
    { name: 'Caffe Latte', desc: 'Smooth and mild', price: 130, art: '🥛' },
    { name: 'Hazelnut Coffee', desc: 'Nutty flavour', price: 150, art: '🌰' },
    { name: 'Dalgona Coffee', desc: 'Whipped coffee', price: 140, art: '🍮' },
    { name: 'Espresso', desc: 'Double shot', price: 90, art: '⚡' },
  ],
  'Cold Drinks': [
    { name: 'Cold Coffee', desc: 'With ice cream', price: 130, art: '🧋' },
    { name: 'Masala Shikanji', desc: 'With a jaljeera twist', price: 60, art: '🍋' },
    { name: 'Mango Shake', desc: 'Seasonal', price: 120, art: '🥭' },
    { name: 'Oreo Shake', desc: 'Thick and creamy', price: 150, art: '🍪' },
    { name: 'Iced Tea', desc: 'Peach or lemon', price: 90, art: '🧊' },
    { name: 'Lassi', desc: 'Sweet or salted', price: 70, art: '🥛' },
  ],
  'With Your Chai': [
    { name: 'Bun Maska', desc: 'Buttered bun', price: 40, art: '🍞' },
    { name: 'Biscuit Plate', desc: 'Made for dunking', price: 20, art: '🍪' },
    { name: 'Onion Pakoda', desc: 'Perfect for a rainy day', price: 70, art: '🧅' },
    { name: 'Mathri', desc: 'Just like home', price: 30, art: '🥨' },
    { name: 'Rusk', desc: 'Crunchy', price: 25, art: '🍘' },
  ],
};

export const zone = [
  { name: 'Pool Table', desc: '8-ball and 9-ball, 2 tables', price: '₹150/hour', art: '🎱', bg: '#2f9e44' },
  { name: 'Tekken', desc: 'Fighting games, 1v1 battles on PS5', price: '₹80/hour', art: '🥊', bg: '#e03131' },
  { name: 'GTA V', desc: 'Open world on PS5, big screen', price: '₹80/hour', art: '🚗', bg: '#1971c2' },
  { name: 'EA Sports FC', desc: 'Football, 2-4 players, tournaments', price: '₹80/hour', art: '⚽', bg: '#5c940d' },
  { name: 'Racing Games', desc: 'With steering wheel and pedals', price: '₹100/hour', art: '🏎️', bg: '#f08c00' },
  { name: 'VR Corner', desc: '15 minute sessions', price: '₹120/session', art: '🥽', bg: '#7048e8' },
  { name: 'Carrom', desc: '2 or 4 players', price: 'Free', art: '🎯', bg: '#e8590c' },
  { name: 'Foosball', desc: '2v2 table soccer', price: '₹50/game', art: '🥅', bg: '#0c8599' },
  { name: 'Table Tennis', desc: 'Rackets provided', price: '₹60/hour', art: '🏓', bg: '#c2255c' },
  { name: 'Board games', desc: 'Ludo, chess, UNO, Jenga', price: 'Free', art: '🎲', bg: '#9c36b5' },
  { name: 'Darts', desc: 'Safe magnetic board', price: 'Free', art: '🎯', bg: '#495057' },
  { name: 'Retro corner', desc: 'Classic 8-bit and 16-bit games', price: '₹50/hour', art: '👾', bg: '#d6336c' },
];

export const craft = [
  { name: 'Pottery wheel', desc: 'Make your own kulhad or bowl', price: '₹299', art: '🏺', bg: '#b5651d' },
  { name: 'Clay modelling', desc: 'Small toys and figures', price: '₹199', art: '🧱', bg: '#e8590c' },
  { name: 'Diya painting', desc: '4 diyas, paints and glitter', price: '₹149', art: '🪔', bg: '#f59f00' },
  { name: 'Kulhad painting', desc: 'Paint your own cup', price: '₹129', art: '🎨', bg: '#d6336c' },
  { name: 'Rangoli', desc: 'Festival special', price: '₹99', art: '🌸', bg: '#ae3ec9' },
  { name: 'Friendship bands', desc: 'Threads and beads', price: '₹79', art: '🧶', bg: '#1c7ed6' },
  { name: 'Origami', desc: 'Paper animals', price: '₹49', art: '🦢', bg: '#0ca678' },
  { name: 'Canvas painting', desc: 'Paint night with friends', price: '₹349', art: '🖼️', bg: '#5f3dc4' },
];

export const activities = [
  { day: 'Monday', name: 'Poetry Evening', desc: 'Share your own shayari and poems', art: '📜' },
  { day: 'Tuesday', name: 'Board Game Night', desc: 'Ludo, UNO and chess tournaments', art: '🎲' },
  { day: 'Wednesday', name: 'Antakshari', desc: 'Make teams and sing', art: '🎶' },
  { day: 'Thursday', name: 'Clay Workshop', desc: 'Learn the pottery wheel, from 6 PM', art: '🏺' },
  { day: 'Friday', name: 'Open Mic', desc: 'Comedy, music, stories', art: '🎤' },
  { day: 'Saturday', name: 'Gaming Tournament', desc: 'Fighting and football games, with prizes', art: '🏆' },
  { day: 'Sunday', name: 'Movie & Match Screening', desc: 'Big screen and popcorn', art: '🎬' },
  { day: 'Every day', name: 'Birthdays & Group Bookings', desc: 'Cake, decorations and game packages', art: '🎂' },
];
