<div align="center">

# 🎓 CampusMart

### *The Smart College Marketplace*

[![Next.js](https://img.shields.io/badge/Next.js-16.1-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![Firebase](https://img.shields.io/badge/Firebase-Authentication-orange?style=for-the-badge&logo=firebase)](https://firebase.google.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)

**A hyperlocal marketplace built exclusively for college students. Buy, sell, and bid on campus essentials with dynamic pricing and live auctions.**

[🚀 Live Demo](#) • [📖 Documentation](#features) • [🐛 Report Bug](../../issues) • [✨ Request Feature](../../issues)

---

</div>

## 🌟 Why CampusMart?

Traditional marketplaces like OLX struggle with **trust** and **logistics** in college settings. CampusMart solves this with:

- ✅ **Verified Students Only** - College email authentication (.edu/.ac.in domains)
- ⚡ **Live Auctions** - "Rapido-style" dynamic pricing for high-demand items
- 📉 **Smart Price Drops** - Auto-decrease prices on stale listings
- 🏫 **Campus-Only** - Meet in your hostel, no shipping hassles
- 🔔 **Real-time Alerts** - Get notified when outbid or prices drop

---

## ✨ Features

### 🔥 Live Auction System
When an item gets **5+ views in an hour** or **3+ chat requests**, it automatically converts into a live 15-minute auction with countdown timer and confetti celebrations for winners!

### 🧠 Smart Pricing
Items unsold for 7+ days automatically drop by **5%** to keep your feed fresh and sellers motivated.

### 🎯 Student Verification
Only verified college students can access the platform. No strangers, no spam—just your campus community.

### 📱 Mobile-First Design
Gorgeous UI with glassmorphism effects, smooth animations, and a bottom navigation bar optimized for one-handed use.

### 🔔 Push Notifications
- **Outbid Alerts** - Get notified when someone bids higher
- **Price Drop Alerts** - Track items on your wishlist
- **Surge Alerts** - Know when your item goes into auction mode

---

## 🛠️ Tech Stack

### Frontend
- **[Next.js 16](https://nextjs.org/)** - React framework with App Router
- **[TypeScript](https://www.typescriptlang.org/)** - Type safety
- **[Tailwind CSS](https://tailwindcss.com/)** - Utility-first styling
- **[shadcn/ui](https://ui.shadcn.com/)** - Beautiful component library
- **[Framer Motion](https://www.framer.com/motion/)** - Smooth animations
- **[Sonner](https://sonner.emilkowal.ski/)** - Toast notifications

### Backend & Infrastructure
- **[Firebase Authentication](https://firebase.google.com/products/auth)** - Email/password auth with verification
- **[Firebase Firestore](https://firebase.google.com/products/firestore)** - NoSQL database (ready to integrate)
- **[Vercel](https://vercel.com/)** - Deployment platform

---

## 📸 Screenshots

<div align="center">

### 🏠 Home Feed
![Home Feed](https://via.placeholder.com/800x450/8B5CF6/ffffff?text=Live+Auctions+%2B+Fresh+Arrivals)

### 🔥 Live Auction Room
![Auction](https://via.placeholder.com/800x450/EF4444/ffffff?text=Real-time+Bidding+with+Timer)

### 📝 Smart Sell Flow
![Sell Page](https://via.placeholder.com/800x450/10B981/ffffff?text=Auto-Price+Drop+Toggle)

</div>

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** 18+ and npm
- **Firebase Account** ([Create one here](https://console.firebase.google.com/))

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/college-marketplace.git
   cd college-marketplace
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure Firebase**
   
   Create a `.env.local` file in the root directory:
   ```env
   NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_auth_domain
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_storage_bucket
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
   ```

4. **Enable Firebase Authentication**
   - Go to Firebase Console → Authentication → Sign-in method
   - Enable **Email/Password** provider

5. **Run the development server**
   ```bash
   npm run dev
   ```

6. **Open [http://localhost:3000](http://localhost:3000)** 🎉

---

## 📂 Project Structure

```
college-marketplace/
├── src/
│   ├── app/
│   │   ├── (auth)/           # Login & Signup pages
│   │   ├── (dashboard)/      # Protected marketplace routes
│   │   ├── layout.tsx        # Root layout with AuthProvider
│   │   └── page.tsx          # Home feed
│   ├── components/
│   │   ├── auth/             # ProtectedRoute wrapper
│   │   ├── marketplace/      # Navbar, MobileMenu, SplashScreen
│   │   └── ui/               # shadcn components
│   ├── contexts/
│   │   └── AuthContext.tsx   # Firebase auth state management
│   └── lib/
│       ├── firebase.ts       # Firebase config
│       ├── auction-logic.ts  # Pricing algorithms
│       └── notifications.ts  # Toast helpers
└── public/                   # Static assets
```

---

## 🎮 Usage

### As a Buyer
1. **Sign up** with your college email (.edu or .ac.in)
2. **Browse** the feed or search for specific items
3. **Bid** on live auctions or buy items at fixed prices
4. **Chat** with sellers to coordinate meetups

### As a Seller
1. Click **"Sell"** from the navigation
2. Upload photos and set your **base price**
3. **Enable "Auto-Price Drop"** to boost visibility if unsold
4. Watch your item go into **auction mode** if it gets hot! 🔥

---

## 🧪 Key Algorithms

### Surge Detection (Auction Trigger)
```typescript
// Item converts to auction if:
- 5+ views in 60 minutes, OR
- 3+ "Chat" button clicks
// Auction lasts 15 minutes
```

### Price Decay (Auto-Drop)
```typescript
// If opted in by seller:
- After 7 days unsold → Drop by 5%
- Never goes below seller's floor price
```

See [`src/lib/auction-logic.ts`](src/lib/auction-logic.ts) for full implementation.

---

## 🗺️ Roadmap

- [x] Firebase Authentication
- [x] Live Auction UI with confetti
- [x] Responsive design (mobile-first)
- [ ] Firestore integration for real listings
- [ ] Real-time chat (Firebase Realtime Database)
- [ ] Image upload to Firebase Storage
- [ ] Push notifications (FCM)
- [ ] Admin dashboard for moderation
- [ ] Analytics (Google Analytics)

---

## 🤝 Contributing

Contributions are what make the open-source community amazing! Any contributions you make are **greatly appreciated**.

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📝 License

Distributed under the MIT License. See [`LICENSE`](LICENSE) for more information.

---

## 👨‍💻 Author

**Your Name**

- GitHub: [@yourusername](https://github.com/yourusername)
- LinkedIn: [Your LinkedIn](https://linkedin.com/in/yourprofile)

---

<div align="center">

### 🌟 Star this repo if you find it useful!

**Made with ❤️ for college students**

</div>
