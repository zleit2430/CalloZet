# Meniu pe buget

Aplicație mobilă (iOS și Android) de nutriție pe buget. Alegi obiectivul (slăbire, menținere, îngrășare, masă musculară), iar aplicația îți calculează caloriile și macronutrienții, îți face un meniu pe 7 zile din alimente ieftine din România și îți ține jurnalul zilnic. Fotografiezi mâncarea direct din aplicație și primești caloriile, proteinele, carbohidrații și grăsimile.

Făcută cu [Expo](https://expo.dev) (React Native), un singur cod pentru ambele platforme.

## Ce e în proiect

- `src/app/` ecranele (Expo Router): obiectiv, Azi (jurnal + cameră), Meniu, Cumpărături, Profil, cameră, verificarea analizei
- `src/lib/` calculele (Mifflin-St Jeor, ținte, meniu, înlocuiri), alimentele și prețurile, salvarea pe telefon
- `server/` serverul mic care trimite poza la Claude. Cheia Claude API stă doar aici, niciodată în aplicație.

## Cum o pornești pe telefon

1. Instalează [Node.js](https://nodejs.org) (versiunea 20 sau mai nouă) pe calculator.
2. În folderul proiectului: `npm install`, apoi `npx expo start`.
3. Pe telefon instalezi **Expo Go** (App Store sau Google Play) și scanezi codul QR afișat.

Meniul, profilul și jurnalul merg fără server. Pentru analiza din poză:

1. În `server/`: `npm install`, apoi `ANTHROPIC_API_KEY=cheia-ta node index.js`.
2. Copiezi `.env.example` în `.env` și pui la `EXPO_PUBLIC_API_URL` adresa serverului (de exemplu IP-ul calculatorului în rețeaua de acasă, `http://192.168.1.10:8787`).

## Date

Profilul, meniul și jurnalul se salvează doar pe telefon. Pozele se trimit la server doar pentru analiză și nu se păstrează.

## De făcut

- Cont și sincronizare între telefoane
- Istoric pe săptămână și grafice
- Temă întunecată
- Publicare în App Store și Google Play (cu EAS Build)

## Model AI local (opțional)

Serverul poate folosi, în loc de Claude, un model open-source rulat cu [Ollama](https://ollama.com), ca să nu plătești pe fiecare cerere:

```
ollama pull qwen2.5vl:7b
cd server
AI_PROVIDER=ollama OLLAMA_MODEL=qwen2.5vl:7b node index.js
```

`OLLAMA_URL` (implicit `http://127.0.0.1:11434`) arată unde rulează Ollama. Modelele locale greșesc mai des la recunoașterea mâncării din poze decât Claude, iar pe un server au nevoie de placă video.
