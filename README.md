# Rulebook Companion

Interaktívna webová aplikácia na učenie pravidiel spoločenských hier a rýchle vyhľadávanie počas hrania (inšpirovaná vetveným postupom z Dized, bez obmedzenia veľkosti a s podporou plnej HD grafiky).

## Aktuálne hry v aplikácii
- **Dune: Imperium – Uprising / Duna: Impérium – Povstání (SK / CZ)** — hlavné pravidlá (20 str.), Board Space Guide (22 políčok), **Rivali (1–2 hráči)**, **Hra 6 hráčov (Tímy 3v3)**, simulátor boja/červov/Shield Wallu, vetvený Sprievodca 1. kolom, 28 FAQ a **15 EN + 15 CZ (REXhry) inštruktážnych obrázkov**.
- **King of Tokyo** — kompletné pravidlá, simulátor 6 kociek (+ zelená kocka), vetvený Sprievodca 1. kolom, 22 FAQ (vrátane 10 špeciálnych kariet) a **7 inštruktážnych obrázkov**.

## Štruktúra projektu
```text
├── index.html                           # Hlavná aplikácia (SK/CZ, svetlý/tmavý režim, PWA)
├── manifest.json                        # PWA manifest pre pridanie na plochu mobilu
├── .github/workflows/deploy-pages.yml   # Automatické nasadenie na GitHub Pages
└── assets/
    ├── dune-imperium-uprising/
    │   ├── en/                          # 15 HD anglických inštruktážnych obrázkov (.webp)
    │   ├── cz/                          # 15 HD českých REXhry obrázkov (.webp)
    │   └── components/                  # Priestor pre grafiku jednotlivých komponentov
    └── king-of-tokyo/
        ├── en/                          # 7 HD inštruktážnych obrázkov (.webp)
        └── components/                  # Priestor pre grafiku jednotlivých komponentov
```

## Lokálne spustenie
```bash
python3 -m http.server 8000
# potom otvor http://localhost:8000
```
