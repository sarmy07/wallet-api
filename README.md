# NestJS Wallet Service

A simple wallet service built with **NestJS**, **TypeScript**, **PostgreSQL**, and **TypeORM**.  
It allows users to create wallets, fund them, transfer between wallets, and view wallet details along with transaction history.

---

## Features

- Create a wallet (USD only)
- Fund a wallet
- Transfer funds between wallets
- Fetch wallet details and transaction history

---

## Tech Stack

- NestJS
- TypeScript
- PostgreSQL
- TypeORM

---

## Setup Instructions

### 1. Clone the Repository

```bash
git clone https://github.com/sarmy07/nestjs-wallet-service.git
cd nestjs-wallet-service
install dependencies:npm install
set up .env file with db configuration
start the app: npm run start:dev
Base URL: http://localhost:3000/

Endpoints:
POST /: create a wallet
POST /id/fund: fund a wallet
POST /transfer: transaction between wallets
GET /:id: get wallet details with transaction history
