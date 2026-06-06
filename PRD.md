# Product Requirements Document (PRD) - Split Unwise

## 1. Project Overview
**Split Unwise** is a streamlined, web-based expense splitting application designed for groups (friends, travelers, roommates) who need a quick and friction-less way to record shared costs and settle debts. The primary value proposition is **"Instant Setup"**—allowing users to start sharing bills without the hassle of traditional account registration.

## 2. Problem Statement
Many expense-splitting apps require complex sign-up processes, email verifications, and heavy mobile app downloads. This creates friction during casual gatherings or trips where people just want to log a quick dinner bill or fuel cost.

## 3. Product Vision
To be the fastest and most intuitive tool for group expense management, prioritizing speed, anonymity, and clear visual summaries.

---

## 4. Feature Details

### 4.1. Instant Participation (Join Flow)
*   **Description**: Users join a group by simply entering a nickname. 
*   **Requirements**:
    *   Validation for non-empty names.
    *   Ephemeral or session-based state (allowing users to "log in" just with a name).
    *   Transition from Landing page to Join UI gracefully.

### 4.2. Dashboard & Expense Tracking
*   **Description**: A central hub showing the financial health of the user and the group.
*   **Sub-features**:
    *   **Summary Cards**: Quick view of "Total Pengeluaran", "Piutang" (User is owed), and "Hutang" (User owes).
    *   **Activity List**: A chronological list of expenses including title, category (Food, Transport, Entertainment, Shopping, Other), payer name, and amount.
    *   **Category Icons**: Visual indicators for quick identification of expense types.

### 4.3. Smart Settlement (Optimization)
*   **Description**: Instead of every single person paying back every single transaction, the system calculates the "net" outcome.
*   **Sub-features**:
    *   **Debt Minimization**: Calculates the most efficient way to settle all debts with the fewest possible transactions.
    *   **Settlement Actions**: Ability to mark a debt as "Selesai Sekarang" (Settled).
    *   **Visual Direction**: Clear "From -> To" UI indicating payment flow.

### 4.4. UI/UX: Bento Design & Theming
*   **Description**: A modern, card-based layout (Bento Grid) that works across devices.
*   **Requirements**:
    *   **Responsive Design**: Mobile-first code with custom desktop layouts (Top NavBar for desktop, Bottom NavBar for mobile).
    *   **Theme Toggle**: Persistent Dark/Light mode toggle.
    *   **Glassmorphism**: Subtle blur and transparency effects for cards.
    *   **Animation**: Smooth layout transitions using `framer-motion`.

### 4.5. Collaborative Sharing
*   **Description**: Sharing the group state with others.
*   **Placeholder Items**: "Share Link" functionality (UI present, intended for unique group IDs in future backend integration).

---

## 5. User Journey / Flow

1.  **Discovery (Landing Page)**: 
    *   User lands on the homepage.
    *   User reads the benefits (Instant setup, shareable links).
    *   User clicks **"Mulai Patungan"**.
2.  **Identity (Join Page)**: 
    *   User is prompted: "Siapa nama kamu?".
    *   User enters nickname and clicks "Mulai Patungan".
3.  **Operation (Dashboard)**: 
    *   User sees the existing group expenses (e.g., "Liburan Bali").
    *   User can view their current balance (Receivables vs Payables).
4.  **Analysis (Summary Page)**:
    *   User navigates to the "Summary" tab.
    *   User sees exactly who needs to pay whom to clear all balances.
    *   User clicks "Selesaikan" after confirming a real-world transfer.
5.  **Persistence**:
    *   User can switch between Light and Dark mode at any time.

---

## 6. Technical Stack
*   **Framework**: React 18+ with TypeScript.
*   **Styling**: Tailwind CSS (with custom design system variables).
*   **Icons**: Lucide React.
*   **Animation**: Framer Motion.
*   **Build Tool**: Vite.

---

## 7. Benefits of Login Feature (Optional/Roadmap)
While **Split Unwise** prioritizes speed with "Instant Setup", adding a login feature provides several advanced benefits:
*   **Multi-Device Synchronization**: Access your group data and balances from any device by logging in.
*   **Transaction History**: Maintain a permanent record of all past trips and group settlements.
*   **Enhanced Security**: Protect group data from unauthorized edits and ensure nickname integrity.
*   **Real-time Notifications**: Receive alerts for new expenses, debt reminders, or settlement confirmations.
*   **Profile Personalization**: Upload avatars and manage personal contact info for better group recognition.
*   **Export & Reports**: Generate monthly or per-trip financial reports directly linked to your account.

---

## 8. Future Considerations
*   **Backend Integration**: Firebase/Supabase for real-time multi-user syncing.
*   **Currency Conversion**: Support for multi-currency trips.
*   **Image Upload**: OCR for scanning receipts.
*   **Export**: Exporting final balances to PDF or Excel.
