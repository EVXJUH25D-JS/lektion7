---
author: Lektion 7 - Web Storage & Projektbygge
date: MMMM dd, YYYY
paging: "%d / %d"
---

# Lektion 7

God dag!

## Dagens agenda

1. Frågor och repetition
2. Introduktion till web storage
3. Projektbygge
4. Eget arbete med handledning

---

# Fråga

Kommer vi att ha redovisning på gruppuppgiften i denna kursen? Eller ska vi endast lämna in projektet? 

# Svar

Nej, endast inlämning.

---

# Fråga

Kommer vi att ha tillgång till de avslutade kurserna under sommaren?

# Svar

Jajamen!

---

# Web Storage

localStorage & sessionStorage

---

## Vad ska vi gå igenom?

- Vad är Web Storage?
- localStorage vs sessionStorage
- API:et — spara, hämta, ta bort
- Arbeta med objekt och arrayer
- Realistiska exempel
- Begränsningar och fallgropar

---

# Problemet

---

## Webbsidor har inget minne

Varje gång vi laddar om sidan börjar allt om från noll.

```javascript
let count = 0;

document.getElementById("btn").addEventListener("click", () => {
    count++;
    document.getElementById("display").textContent = count;
});

// Ladda om sidan → count är 0 igen
```

Variabeln `count` lever bara så länge sidan är öppen. Stänger vi fliken eller laddar om — borta.

---

## Vad om vi vill spara data?

Exempel på saker vi vill bevara mellan sidladdningar:

- Användarens tema (mörkt/ljust läge)
- Varukorgens innehåll
- Formulärdata som inte skickats än
- Inställningar och preferenser
- Senast besökta sida

Vi behöver ett sätt att **spara data i webbläsaren**.

---

## Web Storage: lösningen

Web Storage ger oss två sätt att spara data lokalt i webbläsaren:

| | `localStorage` | `sessionStorage` |
|---|---|---|
| Livslängd | **Permanent** — finns kvar tills vi raderar | **Sessionens längd** — försvinner när fliken stängs |
| Delas mellan flikar? | Ja (samma origin) | Nej — varje flik har sin egen |
| Lagringsutrymme | ~5–10 MB | ~5–10 MB |
| Skickas till server? | Nej | Nej |

Båda sparar data som **strängar**, kopplade till en **nyckel**.

---

## Nyckel-värde: grundkonceptet

Web Storage fungerar som en ordbok — vi sparar och hämtar data via nycklar.

```
┌─────────────────────────────────────┐
│           localStorage              │
├──────────────┬──────────────────────┤
│   Nyckel     │   Värde              │
├──────────────┼──────────────────────┤
│ "theme"      │ "dark"               │
│ "username"   │ "anna"               │
│ "language"   │ "sv"                 │
└──────────────┴──────────────────────┘
```

---

# API:et

Fyra metoder — det är allt

---

## Spara, hämta, ta bort, rensa

```javascript
// Spara
localStorage.setItem("theme", "dark");

// Hämta
const theme = localStorage.getItem("theme");
console.log(theme); // "dark"

// Ta bort en nyckel
localStorage.removeItem("theme");

// Rensa allt
localStorage.clear();
```

Exakt samma API för `sessionStorage` — byt bara ut `localStorage` mot `sessionStorage`.

---

## Allt sparas som strängar

```javascript
localStorage.setItem("count", 42);

const count = localStorage.getItem("count");
console.log(count);        // "42"   ← sträng!
console.log(typeof count); // "string"
```

`42` blir `"42"`. Vi måste konvertera tillbaka:

```javascript
const count = Number(localStorage.getItem("count"));
// eller
const count = parseInt(localStorage.getItem("count"));
```

---

## Hämta något som inte finns

```javascript
const value = localStorage.getItem("finnsInte");
console.log(value); // null
```

`getItem` returnerar `null` om nyckeln inte finns. Bra att kolla:

```javascript
const theme = localStorage.getItem("theme");

if (theme !== null) {
    applyTheme(theme);
} else {
    applyTheme("light"); // Standardvärde
}

// Eller kortare:
const theme = localStorage.getItem("theme") ?? "light";
```

`??` (nullish coalescing) — använd höger sida om vänster är `null` eller `undefined`.

---

## Spara objekt och arrayer

Objekt och arrayer kan inte sparas direkt — de måste bli strängar:

```javascript
// FEL — sparar "[object Object]"
localStorage.setItem("user", { name: "Anna" });

// RÄTT — konvertera till JSON
const user = { name: "Anna", age: 25 };
localStorage.setItem("user", JSON.stringify(user));

// Hämta och konvertera tillbaka
const saved = localStorage.getItem("user");
const parsed = JSON.parse(saved);
console.log(parsed.name); // "Anna"
```

**Mönstret:** `JSON.stringify()` in, `JSON.parse()` ut.

---

## Hjälpfunktioner

Det blir renare med återanvändbara funktioner:

```javascript
function saveToStorage(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

function loadFromStorage(key, defaultValue = null) {
    const saved = localStorage.getItem(key);
    if (saved === null) return defaultValue;
    return JSON.parse(saved);
}
```

```javascript
// Användning
saveToStorage("settings", { theme: "dark", fontSize: 16 });

const settings = loadFromStorage("settings", { theme: "light" });
console.log(settings.theme); // "dark"
```

---

## Spara arrayer

```javascript
const todos = [
    { id: 1, text: "Handla", done: false },
    { id: 2, text: "Städa", done: true }
];

// Spara
saveToStorage("todos", todos);

// Hämta
const loaded = loadFromStorage("todos", []);
console.log(loaded.length); // 2
```

Samma mönster — `JSON.stringify` + `JSON.parse` hanterar arrayer lika bra som objekt.

---

# localStorage vs sessionStorage

---

## localStorage: permanent lagring

```javascript
// Spara
localStorage.setItem("username", "anna");

// Stäng webbläsaren helt
// Öppna igen, gå till samma sida

localStorage.getItem("username"); // "anna" — fortfarande kvar!
```

Data finns kvar **tills vi raderar den** — eller användaren rensar webbläsardata.

Bra för: tema, språk, inställningar, sparade favoriter.

---

## sessionStorage: tillfällig lagring

```javascript
// Spara
sessionStorage.setItem("formData", "halvifyllt formulär");

// Ladda om sidan → fortfarande kvar
sessionStorage.getItem("formData"); // "halvifyllt formulär"

// Stäng fliken → borta
// Öppna ny flik → borta
```

Data lever **bara så länge fliken är öppen**.

Bra för: formulärdata under ifyllning, tillfällig state, steg-för-steg-flöden.

---

## Vilken ska jag använda?

| Fråga | localStorage | sessionStorage |
|-------|-------------|---------------|
| Ska datan överleva om webbläsaren stängs? | Ja | Nej |
| Ska datan delas mellan flikar? | Ja | Nej |
| Är det känslig data? | Tänk efter | Säkrare (kortare livslängd) |
| Är det användarpreferenser? | Ja | Ja |
| Är det temporärt formulärdata? | Nej | Ja |

**Tumregel:** Om det ska finnas kvar imorgon → `localStorage`. Om det bara behövs just nu → `sessionStorage`.

---

# Realistiska exempel

---

## Exempel 1: Mörkt/ljust tema

```html
<button id="themeToggle">Byt tema</button>
```

```javascript
const btn = document.getElementById("themeToggle");

// Ladda sparat tema vid sidladdning
const savedTheme = localStorage.getItem("theme") ?? "light";
document.body.classList.add(savedTheme);

btn.addEventListener("click", () => {
    const current = document.body.classList.contains("dark")
        ? "dark" : "light";
    const newTheme = current === "dark" ? "light" : "dark";

    document.body.classList.remove(current);
    document.body.classList.add(newTheme);

    localStorage.setItem("theme", newTheme);
});
```

Användaren byter tema → det bevaras vid nästa besök.

---

## Exempel 2: Klickräknare som överlever refresh

```html
<p>Antal klick: <span id="count">0</span></p>
<button id="clickBtn">Klicka!</button>
<button id="resetBtn">Nollställ</button>
```

```javascript
let count = Number(localStorage.getItem("clickCount")) || 0;
document.getElementById("count").textContent = count;

document.getElementById("clickBtn").addEventListener("click", () => {
    count++;
    document.getElementById("count").textContent = count;
    localStorage.setItem("clickCount", count);
});

document.getElementById("resetBtn").addEventListener("click", () => {
    count = 0;
    document.getElementById("count").textContent = count;
    localStorage.removeItem("clickCount");
});
```

---

## Exempel 3: Spara formulärdata automatiskt

Användaren fyller i ett formulär men råkar ladda om sidan — datan bevaras:

```html
<form id="contactForm">
    <input type="text" id="name" placeholder="Namn">
    <input type="email" id="email" placeholder="Email">
    <textarea id="message" placeholder="Meddelande"></textarea>
    <button type="submit">Skicka</button>
</form>
```

---

## Exempel 3: JavaScript

```javascript
const fields = ["name", "email", "message"];

// Ladda sparad data vid sidladdning
fields.forEach(field => {
    const saved = sessionStorage.getItem(field);
    if (saved) {
        document.getElementById(field).value = saved;
    }
});

// Spara vid varje knapptryck
fields.forEach(field => {
    document.getElementById(field).addEventListener("input", (e) => {
        sessionStorage.setItem(field, e.target.value);
    });
});

// Rensa vid inskickning
document.getElementById("contactForm").addEventListener("submit", () => {
    fields.forEach(field => sessionStorage.removeItem(field));
});
```

`sessionStorage` — datan behövs bara medan användaren fyller i formuläret.

---

## Exempel 4: Todo-lista med localStorage

```html
<input type="text" id="todoInput" placeholder="Ny todo...">
<button id="addBtn">Lägg till</button>
<ul id="todoList"></ul>
```

---

## Exempel 4: JavaScript

```javascript
function loadTodos() {
    const saved = localStorage.getItem("todos");
    return saved ? JSON.parse(saved) : [];
}

function saveTodos(todos) {
    localStorage.setItem("todos", JSON.stringify(todos));
}

function renderTodos() {
    const list = document.getElementById("todoList");
    const todos = loadTodos();
    list.innerHTML = "";

    todos.forEach((todo, index) => {
        const li = document.createElement("li");
        li.textContent = todo;

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Ta bort";
        deleteBtn.addEventListener("click", () => {
            todos.splice(index, 1);
            saveTodos(todos);
            renderTodos();
        });

        li.appendChild(deleteBtn);
        list.appendChild(li);
    });
}
```

---

## Exempel 4: Lägg till och initiera

```javascript
document.getElementById("addBtn").addEventListener("click", () => {
    const input = document.getElementById("todoInput");
    const text = input.value.trim();

    if (text !== "") {
        const todos = loadTodos();
        todos.push(text);
        saveTodos(todos);
        renderTodos();
        input.value = "";
    }
});

// Rendera befintliga todos vid sidladdning
renderTodos();
```

Stäng webbläsaren, öppna igen → todos finns kvar.

---

## Exempel 5: Senast besökta sidor

```javascript
function logPageVisit() {
    const history = JSON.parse(
        localStorage.getItem("pageHistory") ?? "[]"
    );

    const visit = {
        url: window.location.pathname,
        title: document.title,
        time: new Date().toISOString()
    };

    history.unshift(visit);

    // Behåll bara de 10 senaste
    if (history.length > 10) {
        history.length = 10;
    }

    localStorage.setItem("pageHistory", JSON.stringify(history));
}

logPageVisit();
```

---

## Exempel 6: Steg-för-steg-formulär

Användaren fyller i ett flerstegsformulär — `sessionStorage` bevarar datan mellan stegen:

```javascript
// Steg 1: Spara och gå vidare
document.getElementById("nextBtn").addEventListener("click", () => {
    const data = {
        name: document.getElementById("name").value,
        email: document.getElementById("email").value
    };
    sessionStorage.setItem("step1", JSON.stringify(data));
    window.location.href = "step2.html";
});

// Steg 2: Ladda data från steg 1
const step1 = JSON.parse(sessionStorage.getItem("step1"));
document.getElementById("summary").textContent =
    `Hej ${step1.name}! Nästa steg:`;

// Steg 3 (sista): Rensa allt
sessionStorage.clear();
```

---

# Inspektera i webbläsaren

---

## DevTools: se vad som sparats

Öppna DevTools (F12) → **Application** (Chrome) eller **Storage** (Firefox)

```
DevTools
├── Application
│   ├── Local Storage
│   │   └── https://din-sida.se
│   │       ├── theme: "dark"
│   │       ├── todos: "[{...}, {...}]"
│   │       └── username: "anna"
│   └── Session Storage
│       └── https://din-sida.se
│           └── formData: "halvifyllt"
```

Vi kan se, redigera och ta bort värden direkt i DevTools. Väldigt användbart vid felsökning.

---

# Begränsningar och fallgropar

---

## Bara strängar

```javascript
// Booleaner
localStorage.setItem("loggedIn", true);
localStorage.getItem("loggedIn"); // "true" — sträng!

// Kontrollera med:
const loggedIn = localStorage.getItem("loggedIn") === "true";
```

Allt blir strängar. `JSON.stringify`/`JSON.parse` löser det för objekt och arrayer, men glöm inte konvertering för enkla typer som nummer och booleaner.

---

## Storleksbegränsning

Web Storage har en gräns på ungefär **5–10 MB** per origin (varierar mellan webbläsare).

```javascript
// Kolla hur mycket som används (ungefärligt)
function getStorageSize() {
    let total = 0;
    for (let key in localStorage) {
        if (localStorage.hasOwnProperty(key)) {
            total += key.length + localStorage[key].length;
        }
    }
    return (total * 2 / 1024).toFixed(1) + " KB";
}
```

Om vi behöver spara mycket data → använd backend istället eller annan lösning.

---

## Säkerhet: inte för känslig data

Web Storage är **inte säkert**:

- All JavaScript på sidan kan läsa localStorage
- XSS-attacker kan stjäla all sparad data
- Datan lagras i klartext på användarens dator

**Spara aldrig:**
- Lösenord
- Personuppgifter (personnummer, kreditkort)
- Allt som inte borde vara läsbart i klartext

**Spara gärna:**
- Preferenser (tema, språk)
- UI-state (öppna/stängda paneler)
- Icke-känslig applikationsdata

Tokens (JWT, session-tokens) kan vara okej i vissa fall, men föredra cookies.

---

## Felhantering: try/catch

localStorage kan misslyckas — t.ex. om lagringen är full eller i privat läge i äldre webbläsare:

```javascript
function safeSave(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
    } catch (error) {
        console.error("Kunde inte spara:", error);
        return false;
    }
}

function safeLoad(key, defaultValue = null) {
    try {
        const saved = localStorage.getItem(key);
        return saved ? JSON.parse(saved) : defaultValue;
    } catch (error) {
        console.error("Kunde inte läsa:", error);
        return defaultValue;
    }
}
```

---

## Same-Origin Policy gäller

Varje origin (protokoll + domän + port) har **sin egen** storage.

```
https://app.se        → sin egen localStorage
https://api.app.se    → sin egen (annan subdomän)
http://app.se         → sin egen (annat protokoll)
https://app.se:3000   → sin egen (annan port)
```

Data sparad på en origin är **inte tillgänglig** från en annan.

---

## Synkront API

`localStorage` och `sessionStorage` är **synkrona** — de blockerar tråden.

I normala fall märks det inte. Men om vi sparar stora mängder data kan det påverka prestanda.

```javascript
// Undvik att spara i varje tangenttryck
// Använd debounce:
let timeout;
input.addEventListener("input", (e) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => {
        localStorage.setItem("draft", e.target.value);
    }, 500); // Spara 500ms efter att användaren slutat skriva
});
```

---

## Sammanfattning

- Web Storage sparar **nyckel-värde-par** som strängar i webbläsaren
- `localStorage` = **permanent**, delas mellan flikar
- `sessionStorage` = **tillfälligt**, försvinner när fliken stängs
- Använd `JSON.stringify`/`JSON.parse` för objekt och arrayer
- **Spara aldrig känslig data** — lösenord, tokens, personnummer
- Begränsat till ~5–10 MB per origin
- Inspektera med DevTools → Application → Local/Session Storage

---

# Övningar

---

## Övning 1: Tema-växlare

Skapa en sida med en knapp som växlar mellan ljust och mörkt tema. Spara valet i `localStorage` så att det bevaras vid omladdning.

Tips: Använd `document.body.classList` och CSS-klasser.

---

## Övning 2: Favoriter

Skapa en lista med 5 filmer (hårdkodade i HTML). Varje film har en "Favorit"-knapp. Klickade favoriter sparas i `localStorage`. Vid sidladdning ska favoriterna vara markerade.

Bonus: Lägg till en knapp "Visa bara favoriter" som filtrerar listan.

---

## Övning 3: Anteckningsblock

Skapa ett enkelt anteckningsblock med en `<textarea>` som automatiskt sparar texten i `localStorage` medan användaren skriver. Vid sidladdning laddas den sparade texten.

Bonus: Använd debounce så att den inte sparar vid varje tangenttryck. Visa "Sparat!" en stund efter att datan sparats.

---

## Övning 4: Flerstegsformulär

Skapa ett formulär i tre steg (tre separata HTML-sidor eller tre vyer):

1. **Steg 1:** Namn och email
2. **Steg 2:** Adress och postnummer
3. **Steg 3:** Sammanfattning av all data

Använd `sessionStorage` för att bevara data mellan stegen. Rensa vid inskickning.

---

## Övning 5: Highscore-lista

Skapa ett enkelt spel (t.ex. "klicka så många gånger du kan på 10 sekunder"). Spara de 5 bästa resultaten i `localStorage` som en array av objekt:

```javascript
[
    { name: "Anna", score: 47, date: "2025-03-02" },
    { name: "Erik", score: 42, date: "2025-03-01" }
]
```

Visa highscore-listan på sidan. Sortera med bäst resultat först.
