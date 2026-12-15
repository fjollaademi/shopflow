# ShopFlow

E-commerce full-stack: katalog me kërkim e filtra, shportë, porosi me zbritje atomike të stokut, panel admini me statistika dhe përditësime live të statusit të porosive.

<!-- Shto këtu 2-3 screenshot-e: katalogu, shporta, paneli i adminit -->
<!-- ![Katalogu](docs/catalog.png) -->

## Stack

| Pjesa | Teknologjitë |
|---|---|
| Frontend | Next.js (App Router), React, TypeScript |
| Backend | Node.js, Express, TypeScript, Zod |
| Databaza | MongoDB Atlas, Mongoose |
| Real-time | Socket.IO |
| Auth | JWT, bcrypt |
| Monorepo | pnpm workspaces |

## Funksionalitetet

- Regjistrim dhe hyrje me JWT, role `customer` dhe `admin`
- Katalog me kërkim teksti, filtra sipas kategorisë dhe çmimit, renditje dhe pagination
- Shportë e ruajtur në databazë, me kontroll stoku në server
- Porosi me zbritje atomike të stokut dhe çmim të ruajtur në momentin e blerjes
- Statusi i porosive përditësohet live te klienti (Socket.IO)
- Paneli i adminit: statistika (aggregation pipelines), menaxhim porosish dhe produktesh, njoftim live për porosi të reja

## Si ta nisësh lokalisht

Të duhen Node.js, pnpm dhe një cluster MongoDB Atlas (falas).

```bash
pnpm install

# apps/api/.env
# MONGODB_URI=mongodb+srv://USER:PASSWORD@CLUSTER.mongodb.net/shopflow
# JWT_SECRET=nje-tekst-i-gjate-e-i-rastesishem
# PORT=4000

# apps/web/.env.local
# NEXT_PUBLIC_API_URL=http://localhost:4000

pnpm --filter api dev    # http://localhost:4000
pnpm --filter web dev    # http://localhost:3000
```

Për të marrë rolin admin, ndrysho fushën `role` të përdoruesit në koleksionin `users` në `admin`.

## Vendimet teknike

- **Stoku pa overselling:** zbritja bëhet me `findOneAndUpdate` me kushtin `stock >= qty`, që është atomik në MongoDB. Dy blerës nuk mund ta blejnë produktin e fundit njëkohësisht. Nëse një artikull dështon, stoku i rezervuar kthehet mbrapsht.
- **`priceAtPurchase`:** çmimi ruhet në porosi, kështu historiku nuk ndryshon kur ndryshon çmimi i produktit.
- **Çmimi lexohet gjithmonë nga serveri:** klienti dërgon vetëm ID dhe sasi, kurrë çmimin.
- **Indekse:** text index (`title`, `description`) për kërkim dhe compound index `(category, price)` për filtrat.
- **Siguria:** fjalëkalimet me bcrypt (12 raunde), validim me Zod, `helmet`, mesazh i njëjtë për email ose fjalëkalim të gabuar, rolet kontrollohen në backend.
- **Socket.IO me JWT:** lidhja refuzohet pa token të vlefshëm, dhe çdo përdorues hyn vetëm në dhomën e vet (`user:ID`).
- **Token te `localStorage`:** zgjedhje e thjeshtë për projekt demo. Në prodhim do të përdorja cookie `httpOnly` kundër XSS.

## Çfarë mungon (hapat e ardhshëm)

- Pagesa me Stripe (test mode) dhe webhook idempotent
- Teste (Jest, Cypress) dhe CI me GitHub Actions
- Cache me Redis dhe Docker për deploy
