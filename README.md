# LogicLab — Digital Logic Trainer

LogicLab allows users to learn about various logic gates through interactive quests and build and test their own circuits on the virtual IC trainer kit and free sandbox bench. Built with **TanStack Start**, **React 19**, and **Tailwind CSS**.

## Features

- **10 Guided Quests (`/quests/$questId`)**: Progress from a single switch and lamp (`First Light`) through combinational gates (`AND`, `OR`, `NOT`, `XOR`), universal `74LS00` NAND builds, clocks, decade counters (`CNT4`), and shift registers (`SR4`), with live truth-table and clock-edge verification.
- **Virtual IC Trainer (`/kit`)**: Load `74LS00`, `74LS04`, `74LS08`, `74LS32`, `74LS74`, `74LS86`, `CNT4`, and `SR4` chips into four ZIF sockets and patch them to switches, lamps, multi-speed clocks, and a BCD-to-hex display.
- **Free Sandbox Bench (`/trainer`)**: Drop any gate, chip, clock, switch, lamp, or hex display onto the board with automatic `localStorage` persistence.

## Run Locally

```bash
npm install
npm run dev
```

## Build & Deploy

```bash
npm run lint
npm run build
```

When `VERCEL=1` is set (such as during Vercel builds), Vite builds with Nitro (`nitro/vite`) targeting `.vercel/output`.
