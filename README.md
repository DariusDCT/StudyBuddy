# StudyBuddy – platformă pentru găsirea partenerilor de studiu

StudyBuddy este un proiect web pentru materia Programare Web. Aplicația ajută studenții să găsească parteneri de studiu pentru examene, proiecte, teme și sesiuni de recapitulare.

## Scopul aplicației

Platforma permite studenților să creeze sau să caute sesiuni de studiu, să se înscrie la sesiuni existente și să își gestioneze activitatea dintr-un dashboard personal.

## Roluri utilizator

- **Vizitator**
  - vede pagina principală;
  - vede lista sesiunilor disponibile;
  - accesează paginile de login și înregistrare.

- **Student autentificat**
  - creează sesiuni de studiu;
  - se înscrie la sesiuni;
  - vede dashboard-ul personal;
  - editează profilul;
  - schimbă parola;
  - poate folosi resetarea parolei simulată.

- **Administrator**
  - vede lista utilizatorilor;
  - vede toate sesiunile;
  - poate șterge sesiuni nepotrivite;
  - poate reseta datele demo.

## Pagini incluse

- `index.html` – pagina principală
- `login.html` – autentificare
- `register.html` – înregistrare
- `dashboard.html` – activitatea utilizatorului autentificat
- `create-session.html` – creare sesiune de studiu
- `browse-sessions.html` – listă și filtrare sesiuni
- `session-details.html` – detalii sesiune și înscriere
- `profile.html` – editare profil și schimbare parolă
- `reset-password.html` – resetare parolă simulată
- `admin.html` – panou de administrare simulată
- `about.html` – descrierea proiectului

## Funcționalități implementate

- înregistrare utilizator;
- autentificare simulată;
- logout;
- profil utilizator;
- creare sesiune de studiu;
- listare sesiuni disponibile;
- filtrare după materie, facultate, dată și format;
- vizualizare detalii sesiune;
- înscriere la sesiune;
- dashboard cu sesiuni create și sesiuni la care participă utilizatorul;
- panou de administrator;
- ștergere sesiuni de către administrator;
- resetare date demo;
- validări simple pentru formulare;
- mesaje de succes și eroare;
- design responsive pentru desktop și mobil.

## Tehnologii folosite

- HTML5 semantic
- CSS3 responsive
- JavaScript vanilla
- localStorage pentru stocarea datelor

Nu sunt folosite framework-uri sau backend real. Proiectul poate fi rulat local direct în browser.

## Cum se rulează local

1. Descarcă arhiva proiectului.
2. Dezarhivează folderul `StudyBuddy`.
3. Deschide fișierul `index.html` în browser.
4. Pentru testare, folosește conturile demo de mai jos sau creează un cont nou.

## Conturi demo

### Student

- Email: `maria@studybuddy.ro`
- Parolă: `parola123`

### Administrator

- Email: `admin@studybuddy.ro`
- Parolă: `admin123`

## Structura proiectului

```text
StudyBuddy/
├── index.html
├── login.html
├── register.html
├── dashboard.html
├── create-session.html
├── browse-sessions.html
├── session-details.html
├── profile.html
├── reset-password.html
├── admin.html
├── about.html
├── css/
│   └── style.css
├── js/
│   ├── app.js
│   ├── auth.js
│   └── sessions.js
└── README.md
```

## Limitări

- Autentificarea este simulată prin localStorage, nu prin server.
- Parolele nu sunt criptate, deoarece proiectul nu are backend real.
- Datele sunt salvate doar în browserul utilizatorului.
- Dacă se golește localStorage, datele create se pierd.

Aceste limitări sunt normale pentru un proiect static HTML/CSS/JavaScript fără bază de date.
