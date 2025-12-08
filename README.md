# Welcome to SitBoard - Pet & House Sitting Board App 👋

SitBoard is a lightweight mobile application built with Expo (managed workflow) that enables two primary roles:
- **Homeowners (Owners)** who need pet or house sitting services.
- **Sitters** who browse opportunities using a swipe interface or list view.
The app uses **local persistence with Expo SQLite**, includes clean navigation using Expo Router, and provides a simple but structured UI that clearly distinguishes roles and flows.

## 🚀 Getting Started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

## 🧱 Data Persistence (SQLite)

This project uses Expo SQLite for Local Persistence.

### Features:
- Automatic database creation on first run
- Migration + seed data
- - 1 owner user
- - 1 sitter user
- - Demo listings
- Repository layer for clean database access
- Timestamps (created_at, updated_at)
- interest table for sitter saved listings
Database lives inside the app as sitboard.db

## 🏗️ Architecture & Diagrams

Located in **/diagrams**:
- ERD: **SitboardERD.png**
- Architecture Diagram: **sequenceDiagram.png**

They illustrate:
- Entities & relationships
- Flow of data through Screens → Repository Layer → SQLite
- Navigation and component structure

## ⚙️ Remote DB Setup

Not applicable.
This project uses local SQLite only, so:
- No keys required
- No external configuration
- Works fully offline

## 👤 Author
- Name: Joseph Chiko Kasongo
- GitHub: [ChikoDK](https://github.com/Chiko-DK)
- Email: **cdamberd@gmail.com**