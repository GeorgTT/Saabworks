import React from "react";
import "../styles/Meist.css";

function Meist() {
  return (
    <main className="main-wrapper">
      <section className="meist-page">
        <div className="meist-hero">
          <div className="meist-hero-copy">
            <p className="meist-eyebrow">SaabWorks meeskond</p>
            <h1>Meie lugu ja lubadus</h1>
            <p className="meist-lead">
              Oleme ehitanud oma töökoja ümber Saabi insenerikunsti. 2010. aastast
              alates on meie meistrid hoolitsenud nii klassikaliste 900-de kui ka 9-5
              Aero mudelite eest, tuues igasse hooldusse läbipaistvuse, kiiruse ja
              tehase tasemel kvaliteedi.
            </p>
            <div className="meist-stats">
              <div className="meist-stat-card">
                <span className="stat-number">14+ aastat</span>
                <span className="stat-label">Saabidega igapäevaselt</span>
              </div>
              <div className="meist-stat-card">
                <span className="stat-number">900+ klienti</span>
                <span className="stat-label">kes pöörduvad tagasi</span>
              </div>
              <div className="meist-stat-card">
                <span className="stat-number">24h</span>
                <span className="stat-label">kiire reageerimine kriitilistele töödele</span>
              </div>
            </div>
          </div>

          <div className="meist-visual">
            <div className="meist-image-frame">
              <img
                src="/images/autotookoda.png"
                alt="Mehaanik autot parandamas"
                className="meist-img"
              />
              <div className="meist-tag">Saab spetsialistid</div>
            </div>
          </div>
        </div>

        <div className="meist-grid">
          <div className="meist-card">
            <div className="meist-chip">Miks meie</div>
            <h3>Saabile keskendunud töökoda</h3>
            <p>
              Teame Saabi eripärasid mootoritest elektroonikani. Kasutame läbipaistvat
              hinnastust, teavitame iga sammu eel ja hoiame kliendi digitaalsed hooldusandmed
              ühes kohas.
            </p>
            <ul className="meist-list">
              <li>Diagnoos, hooldus ja tuuning ainult Saab platvormidele.</li>
              <li>Originaal- ja OEM-osi toetav varuosapoliitika.</li>
              <li>Prooviajam ja visuaalne ülevaade iga töö lõpus.</li>
            </ul>
          </div>

          <div className="meist-card outlined">
            <div className="meist-chip ghost">Kuidas töötame</div>
            <h3>Selge protsess alates broneeringust</h3>
            <div className="meist-steps">
              <div className="meist-step">
                <span className="step-bullet">1</span>
                <div>
                  <strong>Broneeri aeg</strong>
                  <p>Vali sobiv teenus ja aeg – näed saadavust reaalajas.</p>
                </div>
              </div>
              <div className="meist-step">
                <span className="step-bullet">2</span>
                <div>
                  <strong>Diagnoos ja nõustamine</strong>
                  <p>Vaatame auto üle, jagame fotod ja hinnangu enne töö alustamist.</p>
                </div>
              </div>
              <div className="meist-step">
                <span className="step-bullet">3</span>
                <div>
                  <strong>Teostus</strong>
                  <p>Meie mehaanikud töötavad Saab-spetsiifiliste juhiste järgi.</p>
                </div>
              </div>
              <div className="meist-step">
                <span className="step-bullet">4</span>
                <div>
                  <strong>Üleandmine</strong>
                  <p>Selge ülevaade tehtud töödest ja soovitused järgnevateks hooldusteks.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Meist;
