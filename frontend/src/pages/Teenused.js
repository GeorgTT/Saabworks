import React from 'react';
import { Flame, Wrench, Zap } from 'lucide-react';
import '../styles/Teenused.css';
import { useLocation } from "react-router-dom";
import { useEffect } from "react";

export default function Teenused() {
    const { state } = useLocation();
    const services = [
    {
      icon: Flame,
      title: "Õlivahetus",
      description: "Kvaliteetne mootoriõli vahetus koos filtriga",
      items: [
        "Mootoriõli vahetus",
        "Õlifiltri vahetus",
        "Järgmise hoolduse meeldetuletus"
      ],
      price: "Alates 45€"
    },
    {
      icon: Wrench,
      title: "Remonditööd",
      description: "Üldine auto remont ja hooldus",
      items: [
        "Pidurisüsteemi remont",
        "Veermiku hooldus",
        "Jahutussüsteemi hooldus",
        "Üldremont"
      ],
      price: "Hinnapakkumine kohapeal"
    },
    {
      icon: Zap,
      title: "Diagnostika",
      description: "Täpne auto diagnostika kaasaegsete seadmetega",
      items: [
        "Veakoodi lugemine",
        "Mootori diagnostika",
        "Elektroonika kontroll",
        "Üksikasjalik aruanne"
      ],
      price: "Alates 35€"
    }
  ];

    const slugify = (str) =>
        str
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/\s+/g, "-");

    useEffect(() => {
        const scrollContainer = document.querySelector(".main-content");

        if (scrollContainer) {
            scrollContainer.scrollTop = 0;
        } else {
            window.scrollTo(0, 0);
        }

        requestAnimationFrame(() => {
            if (state?.scrollTo) {
                const el = document.getElementById(state.scrollTo);
                if (el) {
                    el.scrollIntoView({ behavior: "smooth" });
                }
            }
        });
    }, [state]);

  return (
    <div className="services-page">
      <h2>Meie teenused</h2>
      <p className="services-subtext">
        Pakume laia valikut autoremondi- ja hooldusteenuseid. Kõik tööd teostakse kvaliteetsete varuosade ja professionaalste mehaanikute poolt.
      </p>

      <div className="service-card-container">
        {services.map((service, index) => {
          const IconComponent = service.icon;
          return (
            <div key={index} className="service-box"
                 id={slugify(service.title)}>
              <div>
                <IconComponent style={{ width: '40px', height: '40px', color: '#f27c00', marginBottom: '15px' }} />
                <h3>{service.title}</h3>
                <p>{service.description}</p>
                <ul>
                  {service.items.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
              <div className="price">{service.price}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}