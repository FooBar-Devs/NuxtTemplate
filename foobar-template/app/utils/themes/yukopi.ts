export const yukopiTheme: ColorTheme = {
    "name": "Yukopi",
    "colors": {
        "light": [
            {
                "name": "Pozadina",
                "property": "--color-UI-bg-gradient-light",
                "value": "radial-gradient(175% 125% at 50% 0%, rgb(255, 211, 55) 0%, rgba(247, 215, 101, 0.75) 100%)"
            },
            {
                "name": "Druga pozadina",
                "property": "--color-UI-bg-light",
                "value": "rgb(251,236,228)"
            },
            {
                "name": "Tekst na pozadini",
                "property": "--color-UI-text-dark",
                "value": "rgb(65,54,41)"
            },
            {
                "name": "Tekst na primarnoj",
                "property": "--color-UI-text-light",
                "value": "rgb(255,255,255)"
            },
            {
                "name": "Primarna",
                "property": "--color-UI-primary-light",
                "value": "rgb(159,111,25)"
            },
            {
                "name": "Sekundarna",
                "property": "--color-UI-secondary-light",
                "value": "rgb(83,145,182)"
            },
            {
                "name": "Potvrdi",
                "property": "--color-UI-confirm-light",
                "value": "rgb(97,119,31)"
            },
            {
                "name": "Upozorenje",
                "property": "--color-UI-warning-light",
                "value": "rgb(132,107,48)"
            },
            {
                "name": "Greška",
                "property": "--color-UI-error-light",
                "value": "rgb(163,36,14)"
            },
            {
                "name": "Traka",
                "property": "--color-UI-thumb",
                "value": "rgb(244,172,45)"
            },
            {
                "name": "Traka: hover",
                "property": "--color-UI-thumbhover",
                "value": "rgb(100,193,249)"
            }
        ],
        "dark": [
            {
                "name": "Pozadina",
                "property": "--color-UI-bg-gradient-dark",
                "value": "radial-gradient(175% 125% at 50% 10%, rgba(60, 41, 38, 0.25) 0%, rgba(60, 58, 56, 0.5) 51%, rgba(156, 129, 55, 0.35) 100%)"
            },
            {
                "name": "Druga pozadina",
                "property": "--color-UI-bg-dark",
                "value": "rgb(60,58,56)"
            },
            {
                "name": "Tekst na pozadini",
                "property": "--color-UI-text-light",
                "value": "rgb(252,237,229)"
            },
            {
                "name": "Tekst na primarnoj",
                "property": "--color-UI-text-dark",
                "value": "rgb(255,250,248)"
            },
            {
                "name": "Primarna",
                "property": "--color-UI-primary-dark",
                "value": "rgb(205,130,0)"
            },
            {
                "name": "Sekundarna",
                "property": "--color-UI-secondary-dark",
                "value": "rgb(5,151,242)"
            },
            {
                "name": "Potvrdi",
                "property": "--color-UI-confirm-dark",
                "value": "rgb(131,159,44)"
            },
            {
                "name": "Upozorenje",
                "property": "--color-UI-warning-dark",
                "value": "rgb(188,139,22)"
            },
            {
                "name": "Greška",
                "property": "--color-UI-error-dark",
                "value": "rgb(240,97,75)"
            },
            {
                "name": "Traka",
                "property": "--color-UI-thumb",
                "value": "rgb(9,152,241)"
            },
            {
                "name": "Traka: hover",
                "property": "--color-UI-thumbhover",
                "value": "rgb(223,145,12)"
            }
        ]
    },
    "images": {
        "light": [
            {
                "url": "/images/fun/sky.svg",
                "style": "z-index: -10;\nwidth: 100%;\nheight: 100%;\nscale: 150%;\nopacity: 50%;\n"
            }
        ],
        "dark": [
            {
                "url": "transparent",
                "style": "z-index: -10;\nheight: 100%;\nwidth: 100%;\nbackground: 100% 100% repeat url('/images/fun/night_sky.gif'); \nscale: 150%;\nimage-rendering: pixelated;\nopacity: 25%;"
            }
        ]
    }
};