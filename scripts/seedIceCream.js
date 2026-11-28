// scripts/seedIceCream.js
// Run with: node scripts/seedIceCream.js
require('dotenv').config();
const mongoose = require('mongoose');
const cloudinary = require('cloudinary').v2;
const fs = require('fs');
const path = require('path');
const https = require('https');
const http = require('http');

const Product = require('../models/Product');
const Category = require('../models/Category');

// ─── Cloudinary Config ────────────────────────────────────────────────────────
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

// ─── Image Sources ────────────────────────────────────────────────────────────
// Local generated images (absolute paths)
const LOCAL_IMAGES = {
    'vanilla_bean': 'C:/Users/Administrator/.gemini/antigravity/brain/345a8cc8-e23b-48a2-a14e-380c3588af14/icecream_vanilla_bean_1792046895506.png',
    'chocolate_fudge': 'C:/Users/Administrator/.gemini/antigravity/brain/345a8cc8-e23b-48a2-a14e-380c3588af14/icecream_chocolate_fudge_1792046910069.png',
    'strawberry_swirl': 'C:/Users/Administrator/.gemini/antigravity/brain/345a8cc8-e23b-48a2-a14e-380c3588af14/icecream_strawberry_swirl_1792046928306.png',
    'mint_choc_chip': 'C:/Users/Administrator/.gemini/antigravity/brain/345a8cc8-e23b-48a2-a14e-380c3588af14/icecream_mint_choc_chip_1792046943027.png',
    'cookies_cream': 'C:/Users/Administrator/.gemini/antigravity/brain/345a8cc8-e23b-48a2-a14e-380c3588af14/icecream_cookies_cream_1792046957864.png',
    'butter_pecan': 'C:/Users/Administrator/.gemini/antigravity/brain/345a8cc8-e23b-48a2-a14e-380c3588af14/icecream_butter_pecan_1792046977613.png',
    'mango_sorbet': 'C:/Users/Administrator/.gemini/antigravity/brain/345a8cc8-e23b-48a2-a14e-380c3588af14/icecream_mango_sorbet_1792046992314.png',
    'rocky_road': 'C:/Users/Administrator/.gemini/antigravity/brain/345a8cc8-e23b-48a2-a14e-380c3588af14/icecream_rocky_road_1792047009136.png',
    'pistachio': 'C:/Users/Administrator/.gemini/antigravity/brain/345a8cc8-e23b-48a2-a14e-380c3588af14/icecream_pistachio_1792047026099.png',
    'caramel_swirl': 'C:/Users/Administrator/.gemini/antigravity/brain/345a8cc8-e23b-48a2-a14e-380c3588af14/icecream_caramel_swirl_1792047041268.png',
    'lemon_sorbet': 'C:/Users/Administrator/.gemini/antigravity/brain/345a8cc8-e23b-48a2-a14e-380c3588af14/icecream_lemon_sorbet_1792047062693.png',
    'blueberry_cheesecake': 'C:/Users/Administrator/.gemini/antigravity/brain/345a8cc8-e23b-48a2-a14e-380c3588af14/icecream_blueberry_cheesecake_1792047078823.png',
    'coffee_toffee': 'C:/Users/Administrator/.gemini/antigravity/brain/345a8cc8-e23b-48a2-a14e-380c3588af14/icecream_coffee_toffee_1792047092079.png',
};

// Curated Unsplash ice cream image URLs for products without local images
const UNSPLASH_IMAGES = {
    'rainbow_sherbet': 'https://images.unsplash.com/photo-1505394033641-40908b65ddde?w=800&q=80',
    'peanut_butter_cup': 'https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?w=800&q=80',
    'neapolitan': 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=800&q=80',
    'cherry_garcia': 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=800&q=80',
    'matcha_green_tea': 'https://images.unsplash.com/photo-1624353365286-3f8d62daad51?w=800&q=80',
    'banana_split': 'https://images.unsplash.com/photo-1567206563114-c179706e2049?w=800&q=80',
    'coconut_lime': 'https://images.unsplash.com/photo-1488900128323-21503983a07e?w=800&q=80',
};

// ─── Product Data ─────────────────────────────────────────────────────────────
const PRODUCTS = [
    {
        key: 'vanilla_bean',
        name: 'Vanilla Bean Classic',
        description: 'Our signature vanilla bean ice cream made with real Madagascar vanilla beans. Creamy, rich, and perfectly balanced with flecks of real vanilla throughout every scoop.',
        price: 299,
        stock: 150,
    },
    {
        key: 'chocolate_fudge',
        name: 'Chocolate Fudge Supreme',
        description: 'Indulge in our decadent chocolate fudge ice cream, crafted with premium dark cocoa and swirls of velvety hot fudge. A chocolate lover\'s dream come true.',
        price: 349,
        stock: 120,
    },
    {
        key: 'strawberry_swirl',
        name: 'Strawberry Swirl Delight',
        description: 'Fresh garden strawberries blended into our creamy base with gorgeous ruby-red swirls. Made with real fruit for an authentic, refreshing strawberry experience.',
        price: 299,
        stock: 130,
    },
    {
        key: 'mint_choc_chip',
        name: 'Mint Chocolate Chip',
        description: 'Cool and refreshing mint ice cream generously studded with rich dark chocolate chips. A timeless classic that delivers the perfect balance of cool mint and chocolatey crunch.',
        price: 329,
        stock: 140,
    },
    {
        key: 'cookies_cream',
        name: 'Cookies & Cream Dream',
        description: 'Creamy vanilla ice cream filled with generous chunks of real cookies. Every spoonful delivers the perfect crunch and creaminess in one irresistible combination.',
        price: 349,
        stock: 125,
    },
    {
        key: 'butter_pecan',
        name: 'Butter Pecan Royale',
        description: 'Rich buttery ice cream with roasted pecan pieces throughout. Our Southern-inspired classic features a golden caramel undertone that makes it utterly addictive.',
        price: 379,
        stock: 100,
    },
    {
        key: 'mango_sorbet',
        name: 'Tropical Mango Sorbet',
        description: 'Dairy-free and bursting with tropical flavor! Made from real Alphonso mangoes, this sorbet is refreshingly sweet with a vibrant orange-yellow color and silky texture.',
        price: 269,
        stock: 160,
    },
    {
        key: 'rocky_road',
        name: 'Rocky Road Adventure',
        description: 'Our adventurous rocky road features chocolate ice cream loaded with toasted almonds and fluffy marshmallows. Every bite is a delicious journey of textures and flavors.',
        price: 359,
        stock: 110,
    },
    {
        key: 'pistachio',
        name: 'Sicilian Pistachio',
        description: 'Inspired by Italian gelato tradition, this pistachio ice cream features premium roasted pistachios blended into a smooth, pale green base with real nut pieces throughout.',
        price: 399,
        stock: 90,
    },
    {
        key: 'caramel_swirl',
        name: 'Salted Caramel Swirl',
        description: 'Our award-winning salted caramel swirl balances sweet caramel ribbons with a hint of sea salt in a golden vanilla base. The perfect blend of sweet and savory.',
        price: 369,
        stock: 115,
    },
    {
        key: 'lemon_sorbet',
        name: 'Zesty Lemon Sorbet',
        description: 'Bright and refreshing dairy-free lemon sorbet made from freshly squeezed lemons. Perfectly tart and sweet, it cleanses the palate and refreshes on a warm day.',
        price: 249,
        stock: 180,
    },
    {
        key: 'blueberry_cheesecake',
        name: 'Blueberry Cheesecake',
        description: 'New York-style cheesecake flavor transformed into a luscious ice cream. Creamy cheesecake base with swirls of wild blueberry compote and graham cracker crumbles.',
        price: 389,
        stock: 95,
    },
    {
        key: 'coffee_toffee',
        name: 'Coffee Toffee Crunch',
        description: 'Bold espresso ice cream meets crunchy toffee bits in this sophisticated flavor. Perfect for coffee lovers who want a delicious pick-me-up with every scoop.',
        price: 379,
        stock: 105,
    },
    {
        key: 'rainbow_sherbet',
        name: 'Rainbow Sherbet Swirl',
        description: 'A colorful trio of orange, raspberry, and lime sherbet swirled together in one vibrant scoop. Fruity, light, and absolutely gorgeous — a rainbow in every bite!',
        price: 279,
        stock: 170,
    },
    {
        key: 'peanut_butter_cup',
        name: 'Peanut Butter Cup Bliss',
        description: 'Creamy peanut butter ice cream packed with real peanut butter cup pieces and chocolate swirls. The ultimate treat for peanut butter and chocolate lovers.',
        price: 389,
        stock: 100,
    },
    {
        key: 'neapolitan',
        name: 'Classic Neapolitan Trio',
        description: 'The beloved three-flavor classic featuring vanilla, chocolate, and strawberry side by side. A nostalgic delight that has something for everyone in the family.',
        price: 319,
        stock: 140,
    },
    {
        key: 'cherry_garcia',
        name: 'Cherry Garcia Bliss',
        description: 'Dark sweet cherries and chocolate chunks swirled into rich cherry-flavored ice cream. Inspired by the classic, this flavor is bold, fruity, and utterly satisfying.',
        price: 369,
        stock: 110,
    },
    {
        key: 'matcha_green_tea',
        name: 'Premium Matcha Green Tea',
        description: 'Authentic Japanese ceremonial-grade matcha blended into a silky smooth ice cream. Earthy, slightly bitter, and beautifully balanced — a true artisan experience.',
        price: 419,
        stock: 85,
    },
    {
        key: 'banana_split',
        name: 'Banana Split Surprise',
        description: 'All the flavors of a classic banana split in one scoop! Banana ice cream with strawberry and pineapple swirls, chocolate chips, and a cherry on top.',
        price: 359,
        stock: 120,
    },
    {
        key: 'coconut_lime',
        name: 'Coconut Lime Twist',
        description: 'Tropical coconut milk ice cream with a bright lime zest swirl. Dairy-free and vegan-friendly, this exotic combination transports you straight to a beachside paradise.',
        price: 349,
        stock: 130,
    },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Upload a local file to Cloudinary
 */
async function uploadLocalImage(filePath, publicId) {
    console.log(`  📤 Uploading local image: ${path.basename(filePath)}`);
    const result = await cloudinary.uploader.upload(filePath, {
        folder: 'ecommerce-products',
        public_id: publicId,
        overwrite: true,
    });
    return { url: result.secure_url, publicId: result.public_id };
}

/**
 * Download a URL to a temp file, then upload to Cloudinary
 */
async function uploadRemoteImage(imageUrl, publicId) {
    console.log(`  🌐 Downloading & uploading remote image for: ${publicId}`);
    const result = await cloudinary.uploader.upload(imageUrl, {
        folder: 'ecommerce-products',
        public_id: publicId,
        overwrite: true,
    });
    return { url: result.secure_url, publicId: result.public_id };
}

// ─── Main ─────────────────────────────────────────────────────────────────────
async function main() {
    console.log('\n🍦 Ice Cream Product Seeder\n');

    // 1. Connect to MongoDB
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected!\n');

    // 2. Find or create "Ice Cream" category
    console.log('📂 Setting up "Ice Cream" category...');
    let category = await Category.findOne({ name: 'Ice Cream' });
    if (!category) {
        category = await Category.create({
            name: 'Ice Cream',
            description: 'A wide range of premium ice cream flavors, sorbets, and frozen desserts',
            isActive: true,
            displayOrder: 1,
        });
        console.log(`  ✅ Created category: Ice Cream (${category._id})`);
    } else {
        console.log(`  ✅ Found existing category: Ice Cream (${category._id})`);
    }

    // 3. Seed each product
    console.log('\n🍨 Seeding 20 ice cream products...\n');
    let created = 0;
    let skipped = 0;

    for (const product of PRODUCTS) {
        const existing = await Product.findOne({ name: product.name });
        if (existing) {
            console.log(`  ⏭️  Skipped (already exists): ${product.name}`);
            skipped++;
            continue;
        }

        // Determine image source and upload
        let imageData;
        const publicId = `icecream-${product.key}-${Date.now()}`;

        try {
            if (LOCAL_IMAGES[product.key]) {
                imageData = await uploadLocalImage(LOCAL_IMAGES[product.key], publicId);
            } else if (UNSPLASH_IMAGES[product.key]) {
                imageData = await uploadRemoteImage(UNSPLASH_IMAGES[product.key], publicId);
            } else {
                // Fallback: use a generic ice cream image
                imageData = await uploadRemoteImage(
                    'https://images.unsplash.com/photo-1501443762994-82bd5dace89a?w=800&q=80',
                    publicId
                );
            }

            // Insert product into DB
            const newProduct = await Product.create({
                name: product.name,
                description: product.description,
                price: product.price,
                stock: product.stock,
                category: category._id,
                isActive: true,
                image: imageData.url,
                imagePublicId: imageData.publicId,
            });

            console.log(`  ✅ Created: ${product.name} — ₹${product.price} — ${imageData.url}`);
            created++;

        } catch (err) {
            console.error(`  ❌ Failed for "${product.name}":`, err.message);
        }

        // Small delay to avoid rate limits
        await new Promise(r => setTimeout(r, 300));
    }

    // 4. Summary
    console.log('\n─────────────────────────────────────────────');
    console.log(`🎉 Done! Created: ${created} | Skipped: ${skipped} | Total: ${PRODUCTS.length}`);
    console.log('─────────────────────────────────────────────\n');

    await mongoose.disconnect();
    process.exit(0);
}

main().catch(err => {
    console.error('💥 Fatal error:', err);
    process.exit(1);
});
