# Saabworks

Tegemist on Saab marki autodele spetsialiseerunud remonditöökoja veebilehega, mille eesmärk on pakkuda tuge Saab mudelitele. Kuna SAAB ei tooda enam autosid ega varuosi, on paljudel omanikel raskusi nii hoolduse, remondi kui ka varuosade leidmisega.
Veebilehe fookus: aja broneerimine konstultatsiooniks ja remondiks.

---

## Tehnoloogiate loetelu

- React v18.2.0
- Node.js v22.20.0
- Firebase

---

## Projekti käivitamine

Kui on soovi projekti oma enda arvutis avada kasutage järgnevaid juhiseid:

- Clone'i repo oma eelistatud arenduskeskkonda (Vajuta sinist clone nuppu ning vali Clone with HTTPS)
- Ava PyCharm. Kui sul ei ole projekti lahti vali Get from VCS ja kleebi HTTPS link sinna mille repost said. Kui mõni teine projekt on hetkel aktiivne siis leida selle võimaluse ülevalt, kus on hetkel avatud projekti nimi.
- Projekti avamiseks Visual Studio Code's võta ülevalt lahti command pallete ning kirjuta järgmine käsk:
  - Git: Clone
  - Vajuta enter ning kleebi sinna ennem kopeeritud gitlabi link
  - Vali repo kohalik asukoht 
- Kui projekt on ära laadinud, kontrolli üle, kas kõik failid on giti repost õieti alla laetud.
- Ava oma IDE terminal, ning kirjuta järgmised käsud, et frontend käivitada:
  - cd frontend 
  - npm start
  - Seejärel ava oma brauseris järgnev aadress (kui see automaatselt ei avanenud):  http://localhost:3000
- Backendi käivitamiseks ava uus terminal ning kasuta järgmised käske:
  - cd backend
  - node server.js
  - Seejärel ava oma brauseris järgnev aadress (kui see automaatselt ei avanenud):  http://localhost:5050
- Nii frontendi kui ka backendi käivitamisel peaksid lingid ka terminalis saadaval olema. 
