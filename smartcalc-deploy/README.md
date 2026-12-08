# SmartCalc — Flex + Yacc Calculator

A scientific calculator with two parts:

1. **Native (Flex + Yacc/Bison)** – classic compiler-style engine you can build & run in VS Code terminal
2. **Web** – modern browser UI you can deploy to Vercel in one click

---

## 1. Native version (VS Code terminal)

```bash
cd native
make
./smartcalc
```

Requirements: `flex`, `bison` (or `yacc`), `gcc`

```bash
# Ubuntu / Debian / WSL
sudo apt install flex bison build-essential

# macOS
brew install flex bison
```

### Features (native)
- Arithmetic with correct precedence
- `sin cos tan asin acos atan sinh cosh tanh`
- `exp log ln log10 sqrt abs ceil floor pow`
- Constants `pi`, `e`
- Variables (`x = 10`)

---

## 2. Web version (deploy to Vercel)

The `web/` folder is a pure static site (HTML + CSS + JS).

### Local preview
```bash
cd web
# any static server, e.g.
npx serve .
# or open index.html directly
```

### Deploy to Vercel

**Option A – Vercel CLI**
```bash
npm i -g vercel
cd web
vercel
```

**Option B – GitHub**
1. Push this repo to GitHub
2. Go to [vercel.com/new](https://vercel.com/new)
3. Import the repo
4. Set **Root Directory** to `web`
5. Deploy

That’s it – no build step needed.

---

## Project structure

```
smartcalc-deploy/
├── native/           ← Flex + Yacc sources + Makefile
│   ├── calc.l
│   ├── calc.y
│   └── Makefile
├── web/              ← Static site for Vercel
│   ├── index.html
│   ├── style.css
│   └── app.js
└── README.md
```

Enjoy!
