/* EKSEMPEL.JS – eksempelprosjektene i demomodus. Brukes ikke når Supabase er koblet til.
   «mini» er en bitteliten kopi av bildet, som gjør at rastereffekten virker også når du dobbeltklikker index.html. */
const EKSEMPLER = [
 {
  "id": "eks-spill",
  "eier": "demo-elev",
  "slug": "spill-eksempel",
  "tittel": "BLOKKBYEN",
  "undertittel": "Byggespill i nettleseren",
  "trinn": "Vg2",
  "kategorier": [
   "Spill",
   "Programmering"
  ],
  "verktoy": "JavaScript, Canvas",
  "laget_av": "Eksempelprosjekt",
  "aar": "2026",
  "tekst": "Dette er et eksempel som viser hvordan et prosjekt kan se ut. Det forsvinner når siden kobles til databasen.\n\nHer forteller elevene hva de har laget, hvordan de gikk frem, hva som var vanskelig, og hva de er mest fornøyd med.",
  "lenke": "",
  "forside": "images/eksempel/spill1.jpg",
  "samtykke": true,
  "status": "publisert",
  "utvalgt": true,
  "tilbakemelding": "",
  "publisert_dato": "2026-12-20T10:00:00Z",
  "oppdatert": "2026-12-20T10:00:00Z",
  "mini": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAB4AMADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD56ooorqPNCiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiggjqCPrQFgooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKANnRo7dY1kmj3uScE8gfhVzU7qzZNkiCZ+wHGPxqjp/wDx6L9TVW6/4+H+teLVvKs23sfrGAnChldOnGEbTir6LW669/ncpvgMccDNdHovhS5v0Sa5dYLduRj5mYfTt+NaGg+E4Z4Yru/lLrIA6xJwMH1P+FWUmktJnFuxRVJAUdMD2r36VPROR+N43FL2s6dB7N/mY2teE7qxVpbVxcQD8HH4d/wrnGVkYq4KsOCCMEV1El9Pc3cUt1KzBXB9lGewrV1vytZikkg08MkYLG6f5TgenrROMbOS6Bh6lRzhSnrzO19tzg0jeQkRozEDJ2jNNrqre4t7eEjYIlH90daprAmuX629tGkMjAkSN3wM84rzaWMdSfLy6M+7zLhaGAwbxHt05JNtWey7dfvSv5GDRVzUtLvNNk23kLID0ccq30NU67mrbnx0ZKSumFFFFIoKKKKACiiigAooooAKKKKACiirFjZXN9N5VpC8r99o4H1PanuJtJXZXra8O6H/AGsxaS5SGIHGOrN9O1b2k+DEXbJqkm8/88ozgfie/wCFb72+nR7bTy44cDKhRt/WtoUXvI86vjo25aW/czoLHS9NuhA0DkIBhnbcCTzkina/Po8sWy4RZ5cfL5XDL+ParupWVmsPmTS+SQMB2bOfz61zMOm3GoXLtbLmEn/WsNq1cqcUnFRWpnTxlao41J1Ze4rLV6eS7fI6/SAF0uzAztES4z6Yrmrj/XS/7x/nXVWcJt7WGEncY0C5HfFZGqtZPu8sZm7snAz70VasKME5uyKy3AYvM8S6eFg5yert0829l8zlLYA3MIPILrn8677VeNMugBwIm4/CsbRodOgKmVf3+eHl5Gfb0rdu4jPazQg7TIhXJ7ZqKU41qTdN3udOOwmIyzHU4YyDhytPXZq61TW69Dze6/493+lRaNdyWV+k8QUuAQN3TkVr3+jXUJ8uUARsceaOVFbWleHNNSDcWN05GC+cY+gHT8a8nB4Wq53tazP0HiXPcCsO4xnz88WlbXe61ey/PyOX1E32rukYMlxMzcLngf0FXofBNw1qWluo0uOyAZX8TXTT6TFFZiOxiUPuBLE/MfxqdbW8+xNGLwrKejbc49s17XslvI/LnjJJJU3ZHmGpaddabP5V5HsY8gg5DD1BqpXT6zoOpSM7KFuJIzlwj7nIPfHWuZZWRirgqw4IIwRXNKPKz1aNVVI3vdiUUUVJsFFFFABRRRQAVNZWk97cLBaxmSVugFQ1JbTy20okhcq47imvMmV7e7udppPgxF2yapLvP/PKM4H4n/CustreG1iEVvEkUY6KgwK4rSfF7ptjvl3L/err7LULa9QNbyBs9s812U+T7J4OKVe/73b8C3XPa9/x+j/cH9a6Guf19W+1q207SgGccd6uWxjR+I565Wa5vVhiWSaQ4VEUFifYCu/tNJ1DStKtI9RtJrdynR19+n19q6T4YywadpCXS2cDTysweXb+8IBxjd6e1bviPxlEqyWlpaCViMObgAqP+A96+ExfFlbD4+WHpUeaMW03fXTt2/G/kfY0+H44nCxnKpZtJrTT5nADrzXn9xJJDeTYJU7zwfrXpNnZXWo3BS0gaWQnJCLwv9AKi1/w7JA4TVbIqf4ZOx+jCvpcVKji+SkppTauotq9n5bmPDGbyyGrUq1KcpQdk5Lo038n96PKIJ57rUbfezOfMXCjp19K9TPU4rV8L+AZWUPb2yWULc+bKCXYew6/yFM8T+HdR0izuJJY98CocTRcgfXuKwwOYYGlVeFVaLqdk/wvs35bi4jxOJzZxxKpSUFfV7u9tWuiM3GRzWVqdsltE1zbZikBGdpwDz6VQTWZ7aBi4E2BxuOD+dZZ1G5v7tfPkOznCLwo/CvYq1o04uT6HhZfl1bF4iFCm1eTSV9rs131+SC3JkhWSToCDgfjWLPrV/MznzygYY2pwAPao7+aIjylcM+ckDtVrw59l825+3eX5Plj/WdM57VnCsqyTg9DsxmW1MtqSpYiFpr0f3Wuh/h6e7jNwLO3M0kuPnY/KuM8k/jUmteGb3UALhruN7sDBQrhSPQGtJfEOnQxyBQY4owAoC43fQdvxrnNW8XXE+6OzHkx+oPJ/GrlyKNmzjpqtKpzU42ObvLWeyuGguozHKvVTUNPlleVy8jFmPc0yuZ+R7CvbXcKKKKQwooooAKKKKACpba5mtn3QSMh9uhqKinsJpPRnX6T4vdNsd8u4f3q660vrXUIv3To4YfdP+ea8iqW2uZrZ90EjIfbpW0azW5wVsvhPWGjPdNH1BdOgW38oeQCSNvUZOar6jIk97LLGcoxyMj2rz3SPF7ptS+XcOm6ujg1yCVycZhP3XXn8682eR4CvX+sOOr3V9H6/wDAsWszzDDUvYX0WztqvT/gnrHhrVGstOt41jjeEqMhQAc/Xv8AjWZ4h8Yz3gktbSBIoCSrNIA7N+HQVwS+IngmMekrJcT9wvCD65q+pZyGlAEjcsB0z3r5LEcIVI4t1aVpJu6e1vX9LX9D6DD8RUfq6VdOLS23v6f8Gx6Fbarc2MLFG3oqk7H5HT9K4fxLrl/q1pP9rnPl7DiJPlQcenf8a6qf/j2k/wBw/wAq4h0WSMo4yrDBFfP5VRh9YjO2t1+Z72Nk1Rl6P8jirv8A495PpWNcsywsVJB6ZFdL4ggtrKFwtyu4/wDLNj8wrkLq7VlKRjPvX67iFeLj5HwuVVFCtCq9lJP7gtCFkJYgDHU06a+UcRDcfU9KzySepornoxdOHKermeIhjcQ60VZWsPkleU5diaZRRVnFawUUUUDCiiigAooooAKKKKACiiigAooooAKlt7mW2bdC5X1HY/hUVFPYTSejOt0TxX9nURXUShM9VGK7Gxv7a9QNBKpz2zzXkNS21zNbPugkZD7dK2jWa0ZwVsBCesNGe2XHiyCwiaLUJVYsNox94Z9a4bW/F0Iikg05Wkcgr5x+UD3Hc1xU0skzFpGLE880yvGlk+D9t7aEOXyW1+9v8j16OLxMKPsqk+bze/8AXqPllkmYtIxYn1plFFekc6VgooooGFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAf/Z",
  "medier": [
   {
    "id": "spill0",
    "type": "bilde",
    "sti": "images/eksempel/spill1.jpg",
    "poster": "",
    "tekst": "",
    "rekkefolge": 0
   },
   {
    "id": "spill1",
    "type": "video",
    "sti": "images/eksempel/video.mp4",
    "poster": "images/eksempel/spill3.jpg",
    "tekst": "",
    "rekkefolge": 1
   },
   {
    "id": "spill2",
    "type": "bilde",
    "sti": "images/eksempel/spill2.jpg",
    "poster": "",
    "tekst": "",
    "rekkefolge": 2
   },
   {
    "id": "spill3",
    "type": "bilde",
    "sti": "images/eksempel/spill3.jpg",
    "poster": "",
    "tekst": "",
    "rekkefolge": 3
   }
  ]
 },
 {
  "id": "eks-film",
  "eier": "demo-elev",
  "slug": "film-eksempel",
  "tittel": "KLAPP OG KJØR",
  "undertittel": "Kortfilm fra manus til premiere",
  "trinn": "Vg1",
  "kategorier": [
   "Film"
  ],
  "verktoy": "DaVinci Resolve",
  "laget_av": "Eksempelprosjekt",
  "aar": "2026",
  "tekst": "Dette er et eksempel som viser hvordan et prosjekt kan se ut. Det forsvinner når siden kobles til databasen.\n\nHer forteller elevene hva de har laget, hvordan de gikk frem, hva som var vanskelig, og hva de er mest fornøyd med.",
  "lenke": "",
  "forside": "images/eksempel/film1.jpg",
  "samtykke": true,
  "status": "publisert",
  "utvalgt": true,
  "tilbakemelding": "",
  "publisert_dato": "2026-12-19T10:00:00Z",
  "oppdatert": "2026-12-19T10:00:00Z",
  "mini": "data:image/jpeg;base64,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",
  "medier": [
   {
    "id": "film0",
    "type": "bilde",
    "sti": "images/eksempel/film1.jpg",
    "poster": "",
    "tekst": "",
    "rekkefolge": 0
   },
   {
    "id": "film1",
    "type": "bilde",
    "sti": "images/eksempel/film2.jpg",
    "poster": "",
    "tekst": "",
    "rekkefolge": 1
   },
   {
    "id": "film2",
    "type": "bilde",
    "sti": "images/eksempel/film3.jpg",
    "poster": "",
    "tekst": "",
    "rekkefolge": 2
   }
  ]
 },
 {
  "id": "eks-nett",
  "eier": null,
  "slug": "nett-eksempel",
  "tittel": "DIGILABEN",
  "undertittel": "Vi bygger vårt eget nettverk",
  "trinn": "Vg2",
  "kategorier": [
   "Drift og nettverk"
  ],
  "verktoy": "Windows Server, Hyper-V",
  "laget_av": "Eksempelprosjekt",
  "aar": "2026",
  "tekst": "Dette er et eksempel som viser hvordan et prosjekt kan se ut. Det forsvinner når siden kobles til databasen.\n\nHer forteller elevene hva de har laget, hvordan de gikk frem, hva som var vanskelig, og hva de er mest fornøyd med.",
  "lenke": "",
  "forside": "images/eksempel/nett1.jpg",
  "samtykke": true,
  "status": "publisert",
  "utvalgt": true,
  "tilbakemelding": "",
  "publisert_dato": "2026-12-18T10:00:00Z",
  "oppdatert": "2026-12-18T10:00:00Z",
  "mini": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAB4AMADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD56ooorqPNCipIEDyBWzjFdfD8OfEc0McsWjXjRuoZWBXkEZB61lWxFGgk6s1G/dpfmOMZTdopv0VzjKK7b/hWvib/AKAl5+a/40f8K18Tf9AS8/Nf8aw/tLB/8/of+BL/ADL9hV/kf3M4miu2/wCFa+J/+gHefmv+NH/CtfE3/QEvPzX/ABo/tLB/8/of+BL/ADD2NX+R/cziaKmu4RBLs5BHUH1qzbWPnxgorMcZODXalfYxc0ldlCitX+yn/wCecn50f2U//POT86fIyPbQ7mVRWr/ZT/8APOT86P7Kf/nnJ+dPkYe2h3Mqir9zY+RGS6spxkZNVrWJZXKtnp2qbNaFKaauiGitX+yn/wCecn50f2U//POT86fIyfbQ7mVRWp/ZTf8APOT86P7Kb/nnJ+dHIw9tDuZdFah0tgCTHJge9Z9wgjlKrnHvQ4tblRnGWxHRRRUlhRRRQBLaDM2PY19CaZ8XtGtdNtLd7DUi8MKRkqiYJCgcfN7V8+Wf+vH0NdRHdQiNQZBkAetcGYZNhc1jGOJT93aztuOGPrYKTdHqeyf8Ll0T/oH6n/3wn/xVVb74saBeiASWWsp5MqzDyiq5I7HDcj2ryb7XB/z1H60yW5jYL5dwEwwJ+XOR6V5keC8ri7pP/wACZvHiLGp3X5HqDfEjw40kLm38QgxXhvQBKMFyMbT83Kf7PSrOk/FTw/plvJDDaa3KryvMTOyyEFjkgEtwPQV5prGpafdPZnTYRYrFEiTje0nnOM7n5+7njgdMVV+1wf8APQfrVy4Ry+a5Jc1v8Q3nuLleo2r+ju/wtoc1qrB7tnHRiWGfcmtTR3ZIvlikkyo+4ucVk6h/rh9P616p8D/EOleH21NtYvEtVmjiEZZWO7BbPQH1Ferj8VUwWHnWowc5RtaK3eqXZ+uxzUaMcRKNOpLlT6nI+e//AD63P/fs0ee//Prc/wDfs19Cf8LG8J/9BqH/AL4f/wCJo/4WN4T/AOg1D/3w/wD8TXy/+tuY/wDQDL/yb/5A9D+wsJ/z/X4f5nzxI7SPGxtrsFDkYQjP1ohdok2rbXZGScshJr6C1H4h+F57i0ez8QQ2sUbAzR+U7+cMYxkr8vPPFR6n8QfDdxqVjNZeI4bS0iJNxb+Qz+eCuB8xGVweeK1/1lxtrfU3p/j/APlfkvvXnbSWV0b+0+sXbvfbro7+92fTofOmsOzxfNFJHhT99cZrJ0//AFx+n9a9U+OHiHSvEDaY2j3iXSwxyiQqrDbkrjqB6GvLtJYLeIzHADKSfbIr6PAYupi8PCvVpuEnf3XurNrsvXY8urQhQlKlCXMl1Oj89/8An1uf+/Zo89/+fW5/79mvoT/hY3hP/oNQ/wDfD/8AxNH/AAsbwn/0Gof++H/+Jr5f/W3Mf+gGX/k3/wAgeh/YWE/5/r8P8zwiy1i4s7G/tY7Aul4io7SW250CtkFCfun1xS6zrNxq2oSXk9gYpHCgpb23loNqgDCj6V71H8SPCCxyB9WhZmA2ttkG3/x3mnzfErwa6TCLU4Y2YAIcSHYe5+7zWi4mx0ld4N/+T+f/AE78l9687OOU0Kb92v5dOuj+15v8T5zknco+ba4GQeTGcCuXvP8AXn6CvpY+OtBTwvPZ3fiSG/vzbSIZhA0fmsQcfKBgdQK+aLrib8BXs5VmVfHRmq1F0+VpK99fNXjF/gcuJw0KE+aNTncrt7b+dmyKiiivVMAooooAms/9ePoa6iOKAxrlI84HpXL2f+vH0NdKljCyKSGyQD1rakceJtdXZL5Vv/ci/Srul2+ju1z/AGo8kQEDmDyI1bdL/CrZPCnuazvsEHo351d0vQrW+a5Et5BZ+TA8ymdyPNK9I1wPvHtWjOaLV9/6+8XWINLjez/sdmmVoUNybhFQpJzuCY6qOME1WMVv2SP8hVeS0hQpiOR9xx8p6e5rQ1bQ7WwuI4oryC9DxJKZLdyVUsMlDkD5h0NStdUaz9xOEt9P63OP1D/XD6f1r1f4FWOk3z6oNZt7KZUji8v7UFOCS2cZ/CvKNQ/1w+n9a9L+DnhPS/FJ1BNXjldbeOMx+XIUxu3Zz+Qrwc/lCOX1XUm4rTVatarbVfmevl6k68FFJvXR7bP1PZv7B8H/APQP0T/viOj+wfB//QP0T/viOsX/AIVF4U/597v/AMCDR/wqLwp/zwu//Ag1+Ye3wf8A0F1f/Af/ALc+n5K//PmH3/8A2pJaaNpTeX9r0Xwsmbl1fYynEH8DDj7x7itDS9C8LPZSNqemaBFdhjsSBY2QjPGSfasXS/hR4WvoLiSSyv7QxOyhJ5yDJg4yuOx61St/hr4Zla1DaLrEfnyOjF5v9UF6M3se1dkquF3+sT+71/6ef1ZfO1RxDi4exhddb69+xyXx1sdJsX0saNb2UKvHL5n2UKMkFcZx+NeUaf8A64/T+tel/GPwnpfhY6emkRyotxHIZPMkL527cY/M15pp/wDrj9P61+h8PyhLL6Tpzclrq9G/ee+r/M+Vx6kq8+ZJPTRbbI6fyrf+5F+lHlW/9yL9Kj+wQejfnR9gg9G/OvobPseFePdkvlW/9yP9KZbxRFV+0JCpz82zBwM/4U37BB6N+dRQ20UjxKYZUEhIJY8J7motds6OZRjFtLZ/PdXeu66ei0fXT1uDSY766XR3kmsR/qZJ0VJCMdwOBzmuLvP9efoK7HW9FtdNv7m2hu4L1IeFuLdiY34zkEj8Pwrjrz/Xn6CoqbIvD25mQ0UUVkdYUUUUATWf+vH0NdGlrIUUi4cZA4/ya5y0OJgfY161Z/DLxRcWcE8U2nCOWNXXdIc4IyM/LWNfMMLgkniZqN9rmbw1bEO1FXscV9kk/wCfmT/P40fZJP8An5k/z+Nd3/wqzxX/AM99M/7+n/4mlHwr8WtnEumnAycSN/8AE1y/6w5W9FXj95UMsxiledNteWn6P8jz+SExFA93IN52jrya0NV0DUNJuI4NQeSGWSJJ1UsDlHGVPB7iutk+F3iqMoJbjS0LnCBpSNx9vl5oT4Y+KZRlLrS3AO3ImJwR2+7R/rBlq3rxHPK8W9YU2l56/ojyS/8A9aPp/WvR/hF4evNfN+tlrV3pJhjjLG3z+8zu64I6Y/WvOdSUpcFW6rkH65r0X4RReJpTf/8ACKXFnC4jj8/7SM5HzbccH3qc6lOOCqSpzUXprLZare6f5G2CSdaCkm1rot9n6HpH/CutZ/6HjV//AB7/AOLo/wCFdaz/ANDxq/8A49/8XR9k+KH/AEEdF/74H/xFH2T4of8AQR0X/vgf/EV+efWMb/0F0fuj/wDIH0Ps6H/Pmf4//JEWmeAtU1SCeax8d6tLHA7JIQGG1lOCOX9aj0bwPqOtWEl7pnjzVp7WN2RnAdcFW2kYLg9RU8Vt8TpFYw6lojqpIYooIBzznC1GqfEjKKur6BmQkIBt+YjqB8vJHeuj2+It/vNP/wAl8/8Ap16fc++inTo8140ZpfP/AOS/Q8++Lvh680A2C3utXerGaOQqbjP7vG3pknrn9K860td90EzjcQufTJr0T4uxeJojYf8ACV3FnM5jk8j7MMYHy7s8D2rzrTWK3G5fvDBH1zX3WSyqSwNNzmpS11js9XtZL8jwMYoqtNRTS00e+y9T3n/hTA/6GKf/AMB//sqP+FMj/oYp/wDwH/8Asq5j/hY3jH/n9tP/AAHX/Cj/AIWN4x/5/bT/AMB1/wAK8D6hxT/0ER/D/wCQOv61k/8Az7f9fM2rz4V2dneWVpc+KJ0uL12SBPspO8qMkZDccetT6X8IYtVsDe2HiSea1B27xbY5yR0LZ6iud/4WL4xJB+2WeR0/0deP0oX4j+MNvy3tnt9rdMfyrRYLiS2tZX9V5/8ATv0/HvofWMos/wB2/Lfbr1/HodHq/wAG2060vJJdenL28TSFDAOcLnGd1eD3ZzMT7CvULr4heLbm0mjlvbRoZEZGxAvKkYPOK8vu+Jz9BXs5XRzGkp/2hNSu/dtbRa72jHy6HHXqYWpJfVY27/1dkNFFFeqZBRRRQBLa/wCu/A19EaZ4v8YRabaRw+C5ZYkhRUk80/MoUYPTvXzvajM2PY19D6Z8XNBtdNtLeS11IvDCkbERrjIUA4+b2r5niahUrU6ap4dVrN73027Nbnfl1SMJy5qnJou2v3plr/hMvGn/AEI83/f0/wCFPj8b+N493l+CZ13KVOJTyD26VH/wuPw//wA+mp/9+k/+KqtffFjw7eCANFrUXlSrKPKCruI7N83K+or5OngMUpJ/2cl53n/8meuq9F6SxTt6R/yJr3xZ4vvntnvPAkk7WzB4S8hPlkdCOKZZ+J/FlnG0dp4BaFGcyFUkIBY9T0pmr/Fjw7qcthJJDrMBs5FlUWyrGJCARhwG+Yc8irs3xo8PyuGNlqC4AXCwoOn/AAKt6uBxDj/uN/8AwP8A+TJji425frLS+X+R846qS12xYbWJJI9Dk8V23w28X3HhMXb2tgl4blEDBnK7dufQH1ridVYPds46MSwz7k1o6VOsEXzhjlR0r9GrYWli6ToV43i91+J8wq1ShapSfvI9c/4XFqX/AEL8P/f9v8KP+Fx6l/0L8P8A3/b/AArzH+0Iv7r/AJUfb4v7r/lXmf6qZP8A8+V98v8AM0/tnH/zfgj0qw+Lt7p8U0Vj4ct4I5mLyLHOwDMTkk8VTT4kCOS1kTwjZK9q7yQMJTmNn+8Rxxmucn8YmZLhTp2nr59pHZkpaqCoTGHXnhzjlu9Yv9oRf3X/ACq3w3lv/Pv/AMml/n5v+mbLN8ZNPnqP7k72Tt+Nl8/I1viT4vuPFgtHurBLM2yOFCuW3bseoHpXEacCZ8KMk4AHrzWlqs6zxfIGGFPWs/SmCXauc4UgnHsRXo0MLSwdNUMOrRWy/Hr5nK60696lV6vc73/hF/FX/QvXn/fNH/CL+Kv+hevP++a9P/4XBoX/AD46t/35X/4qj/hb+hf8+Orf9+V/+Kr5D+3uIP8AoEX4/wCZ6n9l5Z/z9PMP+EX8V/8AQvXv/fNMj8J+KI49kfhu7VPQLxXpFz8VNAuLm1na211DbsWCxoqq+RjDDdyKzrPx94dtfsG0+KZPsfm7fMcN5nmdd/zfNjPy+laRzrOmrywyv6Pz/veS+/yLeBwMeVRrvZrfZPdejTd/V9zhZPC3iW2tHz4eu4oUQknbwoxkmuCu/wDXn6CvfY/iVoVr4bl0uCHXZv3EkSy3Sh3JYHlm3c9fyrwG6GJsewr2sqxuNxSn9cp8lnp0utfNnBXw+HoSXsJXvuRUUUV6pkFFFFAE1n/rx9DXUR3MAjUGRcgCuXs/9ePoa6iOGAxqSiZwK2pX6HFirXVx32qD/notXdL1HSoGuTqFubsPA6QhZTH5ch+65wOQPTvVLyIP+ecdMlhjG3y4Ym+YbsnGB61q7nMuW/8AwxoadqOlwxXovrc3LyQFLdllKeTJkYcjHzDGePeqX2qD/notMkhjBTy4omBb5snGBUhgt/7kdRHp/wAE6au0r26bcvntb8beVzl9Q/1w+n9a1tHlSKI+YwXKjGaydQ/1w+n9a1tGSN4v3iqcKMZqIfEaVrez1NH7VB/z0Wk+1Qf89FpfIg/55x0eRB/zzjrbU4fc8zan1jw6y3Ii0p42e0jiiJumPlzjG6XpyDz8vasKG5jVMSzq7ZPIGOKu61a6ZDcWy6O5uYWiQzNPGIykhHzKBzkA96fq9ppEV5t0mV7i12Id80QRt5A3DGegOah/1udFO3NpbZ78vZ9+vbre1tbGDrEqSxDy2DYU5xWZpJC3iMxwAykn2yK09ZSNIv3aqMqc4rM0kA3qBgCpZQQfTIrKrvqbULez0Pqr/hP/AAn/ANBq0/Jv8KP+E/8ACf8A0GrT8m/wp/8AwinhH/oE6T/3wtH/AAinhH/oE6T/AN8LX4hy5T/LV/8AJf8AI+7vi+8PxKdz468OPdWrweI7KKFGJmjMRYyjHABxxg807UPHnhmbUIJbLxDZ21qoYSQtGXLkjAO7HGDz70298M6Al7YrZ6FoUlq7sLqRyqtGu35So/iJPFUrDw7pzvp327w14ciWQy/bDHKGMQH+r2cfNnv6V1whlnJop28/Z3+13V+//kv90TrYtP7Ommz6/wDD79PkIfGmhL4Wntb3xHZ32oG2kRpUiMfmMQcYUDA6gV8y3XE34CvqzX/C3hCHTdRaz03TPkgkaN/LUNkKcH86+U7r/XfgK+04TWGtX+rqW6vflt125dLf0jws19rzQ9pbZ7X8t7kVFFFfWnlhRRRQBLanE2fY19HaX8J/Dd1plncSi+8yWFJGxPgZKgntXzhA4SQM3TFdJH421yKNI49a1NEQBVUTsAAOgHNePnGCxmLjBYOt7Nq999dux04WtRpSbrQ5rnuv/CofDHpf/wDf/wD+tVW++Ffhm0EBFtq0/myrFiGUHZn+JuOFHc14t/wnOv8A/Qc1T/wIb/Gj/hOdf/6Dmqf+BDf414ccjzpO7xl/nI71jsCnrh/yPbdS+E/hmyks0WLU7n7Q6oWgm3CLIPL8cAYpmn/CvwzeRPIbbVrfbI0e2aUKTg43Djoe1eK/8Jzr3/Qc1T/wIb/Gj/hOdf8A+g5qn/gQ3+NXPJc4a93F2+cgWPwPLb6vr30MHVVCXbIvRSQPwJrR0qBJ4vnzwoxg1kXcomk3jJPcnuasQXoijAVnU4wcV9pB2ep4NSLlG0Td+wQ/7X50v2CH/a/OsX+0j/z0l/Oj+0j/AM9JfzrTnic3savc6PS9Ft7+0v52uYrU2ke8R3D7Xn+YDbGMcnnP0qt/Z8H+1+dYv9pH/npL+dL/AGkf+ekv51LkjaEWk1JX+b7P/gP5eZa1WBIIvkzypzk1l6f/AK4/T+tSz3oljIZnY4wM1XtZVicls9O1TJpu6KhGShZ7nS/2fB6N+dH9nwejfnWN/aR/56S/nR/aR/56S/nWvPE5/Y1e5s/2fB/tfnW1f+EbW0XUSNX024+xiIgQzkm43/8APPjnb/F6Vxv9pH/npL+dJ/aR/wCekv51PMrmjpyslb89d/8AgfcbElhCqMRuyAT1rm7z/Xn6Crh1EkYMkuKo3DiSUsuce9TJppGsItTbtZPZdvIjooorM2CiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKAP/2Q==",
  "medier": [
   {
    "id": "nett0",
    "type": "bilde",
    "sti": "images/eksempel/nett1.jpg",
    "poster": "",
    "tekst": "",
    "rekkefolge": 0
   },
   {
    "id": "nett1",
    "type": "bilde",
    "sti": "images/eksempel/nett2.jpg",
    "poster": "",
    "tekst": "",
    "rekkefolge": 1
   },
   {
    "id": "nett2",
    "type": "bilde",
    "sti": "images/eksempel/nett3.jpg",
    "poster": "",
    "tekst": "",
    "rekkefolge": 2
   }
  ]
 },
 {
  "id": "eks-web",
  "eier": null,
  "slug": "web-eksempel",
  "tittel": "ELEVKAFEEN",
  "undertittel": "Nettside for en oppdiktet kafé",
  "trinn": "Vg1",
  "kategorier": [
   "Nettside",
   "Design"
  ],
  "verktoy": "HTML, CSS, Figma",
  "laget_av": "Eksempelprosjekt",
  "aar": "2026",
  "tekst": "Dette er et eksempel som viser hvordan et prosjekt kan se ut. Det forsvinner når siden kobles til databasen.\n\nHer forteller elevene hva de har laget, hvordan de gikk frem, hva som var vanskelig, og hva de er mest fornøyd med.",
  "lenke": "",
  "forside": "images/eksempel/web1.jpg",
  "samtykke": true,
  "status": "publisert",
  "utvalgt": false,
  "tilbakemelding": "",
  "publisert_dato": "2026-12-17T10:00:00Z",
  "oppdatert": "2026-12-17T10:00:00Z",
  "mini": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAB4AMADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDxCiiiu88QKKQsB3o3L60ALRSbh60bh60ALRSbh60bh60ALRSbh60bh60ALRSbh60bh60ALRSbh60bh60ALRQCD0ooAKKKKACiiigAooooAKKKKACiig9KAOn0vQLqH7NdwXVuGDJOoeHcARyMg9R7VNfeH729aRp7u2BklaY7INvzN1xjt7Vv6YM2NoPWNB+gr2xfg7ZFQf7YueRn/Ur/AI1UoUKUueS1ZxU6uMxXuwd1H003/wCCfNP/AAh83/P5F/3waP8AhD5v+fyL/vg19L/8Kcsv+gxc/wDflf8AGj/hTll/0GLn/vyv+NT7Wh/VzX6vj+35HzR/wh83/P5F/wB8Gj/hD5v+fyL/AL4NfS//AApyy/6DFz/35X/Gorr4Q2cNrNKNXuSY0Z8GFecDPrR7Wh/VxPD49dPyPm3/AIQ+b/n8i/74NH/CHzf8/kX/AHwa7EcgUV0eyief9crdzjv+EPm/5/Iv++DR/wAIfN/z+Rf98Guxoo9lEPrlbucd/wAIfN/z+Rf98Gj/AIQ+b/n8i/74NdjRR7KIfXK3c861bTG0udInlWQuu7KjGOcVRrofGv8AyEYP+uX9TXPVjJWdkepRm5wUpbhRRRUmoUUUUAFFFFABRRRQAUHpRQelAHpemnbYWp9IkP6CuzHx5uwAPtWlccf6l/8AGuL0/wD5B1t/1yX+QrkjZ6lk/wDFN6d+n/xVbVIppXVzy8LNxcrSa+aX5nsX/C+rv/n60r/vy/8AjR/wvq7/AOfrSv8Avy/+NeOfY9S/6FrTv0/+Ko+x6l/0LWnfp/8AFVlyR/lX3M6/bS/5+P8A8Ciex/8AC+rv/n60r/vy/wDjTJvjtdTQyRPd6VtdSpxC/QjHrXj/ANj1L/oWtO/T/wCKo+x6l/0LWnfp/wDFUckf5fwYe1l/z8f/AIFE2pvEVv5irZBbpccsrYwfTpVifUb2CG3ll0/bHPAbiM+cDujBxn257V1Xwu8H6brWj3c+v6JBDcJcbEEMjKCu0HPyt6k12X/Ct/Cv/QM/8jyf/FV8dmXGNPBYuWHlze69bJdujb/Q9zCcPUsRho1IpXfVt/kl69e3bXxT/hJ/+nT/AMif/Wo/4Sf/AKdP/In/ANava/8AhW3hT/oF/wDkeT/4qj/hW3hT/oF/+R5P/iq4/wDXyh2l90f8zf8A1Xj2X3s8U/4Sf/p0/wDIn/1qP+En/wCnT/yJ/wDWr2v/AIVt4U/6Bf8A5Hk/+Ko/4Vt4U/6Bf/keT/4qj/Xyh2l90f8AMP8AVePZfez571u8/tO4jl2eXtTbjOc85rP8n/a/SvpT/hW3hT/oF/8AkeT/AOKo/wCFbeFP+gX/AOR5P/iql8c4Z6tS+6P+ZvHh+UFyq1vVnzX5P+1+lHk/7X6V9Kf8K28Kf9Av/wAjyf8AxVH/AArbwp/0C/8AyPJ/8VS/15w3aX3R/wAyv7Cn5fe/8j5r8n/a/Sjyf9r9K+lP+FbeFP8AoF/+R5P/AIqj/hW3hT/oF/8AkeT/AOKo/wBecN2l90f8w/sKfl97/wAj5r8n/a/SmvHtGc5r6W/4Vt4U/wCgX/5Hk/8Aiq4H4x+FNG0DQbK40mz8iaS58tm8xmyu1jjkn0FduX8W0MbiYYeKleT6pf5mGJyidClKo7aep5HRRRX2R4YUHpRQelAHpenf8g+1/wCuS/yFWKr6d/yD7X/rkv8AIVYrsWx89LdhRRRQSFFFFAHo/wAM/wDkEXX/AF3/APZRXYVx/wAM/wDkEXX/AF3/APZRXYV+CcU/8jav6/oj9YyL/kX0vT9QorF8V+IrTw5p32m6y8j/ACxQqfmkP9B6mvGNc8ba5q0rbrx7aA9IbclAB7kcn8TXPl+TV8cueOke7/Q+pwOVVsYuaOke7/Q+gcH0NFfMsGrajBIJIb+6R+uVmYH+dd34R+JNzDPHba+3n27HAuAMOnucfeH6/Wu3FcNYijDnpyUrdNmdeIyCvSjzU3zfgz1+sDxL4v0PwzNBFrd79medS0Y8t3yAcH7oNbsbrJGrxsGRgGVlOQQehFeY/GHwHq/jC/0ybSXtVS2idH8+QqckgjGAfSvMyqhhq+KjTxk+SGt3t003T6nzOLnVp03Kkry7Gx/wtbwb/wBBf/yXl/8AiaP+FreDf+gv/wCS8v8A8TXkv/Ck/FP/AD10z/v+3/xNH/Ck/FP/AD10z/v+3/xNfW/2Nw7/ANBT/wDAo/8AyJ5P13MP+fX4P/M9a/4Wt4N/6C//AJLy/wDxNH/C1vBv/QX/APJeX/4mvJf+FJ+Kf+eumf8Af9v/AImj/hSfin/nrpn/AH/b/wCJo/sbh3/oKf8A4FH/AORD67mH/Pr8H/me5+GvF+h+Jpp4tEvftLwKGkHlumATgfeArjf2gf8AkWNO/wCvwf8AoDUfB7wJq3g+/wBTm1Z7RkuYkRPIkLHIJJzkD1o/aB/5FjTv+vwf+gNXn5fQw2Hz6lTwk+aCas9/s67W6m2KnUqYCcqytL/gng1FFFfsB8YFB6UUHpQB6Xp3/IPtf+uS/wAhViq+nf8AIPtf+uS/yFWK7FsfPS3YUUUUEhRRRQB6P8M/+QRdf9d//ZRXYVx/wz/5BF1/13/9lFdgOor8E4p/5G1f1/RH6xkX/Ivpen6nz78Q9XfVvFN4xYmC3YwRL2AU4J/E5Nc1V3W4ng1m/ikBDpO6nPruNUq+6wtONKjCENkkfsGHhGnSjCOySCiiitzY9o+D2rPe6HPYzMWeycBCf7jZwPwINZfxkudNgv8ATBqPiXVdGYxPtSyjZhIMjlsEcio/ghE/natNg+XtjTPvkmvULmztroqbm2gmK8AyRhsfnXwWLr08Bm0qiTsu1uq801u+x+dZ/h1LEVKcNL2f5PpY+b/7Q8P/APRQ/E3/AH4k/wDi6P7Q8P8A/RQ/E3/fiT/4uvor+ydO/wCgfZ/9+F/wo/snTv8AoH2f/fhf8K7/APWaj/JP76f/AMrPnP7Nn3X/AJN/8kfOv9oeH/8Aoofib/vxJ/8AF1u+DvFvhnw7qzXtx4w1zU0MTR+Rc27lQSQd3LHnj9a9t/snTv8AoH2f/fhf8KP7J07/AKB9n/34X/Cs63EGGrQdOpCbT31h+lMqGX1ISUoyV15P/wCSJrG6ivbK3u7ckwzxrKhIwSrDI4+hrzX9oH/kWNO/6/B/6A1enoqooVFCqowABgAV5h+0D/yLGnf9fg/9AavP4bt/atG21/0Ztmd/qk79jwaiiiv3A+ECiiigC+msahGiol3IFUYA44FO/trUv+fyT9P8KzqKfM+5n7KHZGj/AG1qX/P5J+n+FH9tal/z+Sfp/hWdRRzPuHsofyr7jR/trUv+fyT9P8KP7a1L/n8k/T/Cs6ijmfcPZQ/lX3Hv/wACLue78N6g9zK0jC7wCew2LXpdeXfs/f8AIsaj/wBfh/8AQFr1Gvw3ib/ka1/X9Eff5UksJTS7HkHxb8NSw3za1aIWt5sC4Cj7j9N30P8AP615vX1LIiyIySKrowwysMgj0Irgtc+GOmXsrS6dPJYu3JQLvj/AZyPzr0sp4gp0qaoYnS2z8vM+3y3OoU6apYjps/LzPF6ktoJbmeOC3jaSaRgqooySfSvTYfhNJ5g8/V08v/YgOf1Ndt4Z8JaX4eG+ziMlyRg3EvL/AIdh+FeliuI8JShek+aXo199zvxGe4anH92+Z/13DwPoP/CPaDFavg3Mh82cj+8e30AwK5b4sa7qej3unJpl5JbrJGxcJjkg16TXNeLPCFn4mmt5Ly4uIjApVRFjnJzzkV8ngsXT+u/WMXqne+l912PmsJiYfWvbYnVO99L/AIHj/wDwm3iP/oLXH6f4Uf8ACbeI/wDoLXH6f4V6F/wqrSf+f6+/8c/wo/4VVpP/AD/X3/jn+FfS/wBq5R/Iv/Af+Ae//aOWfyr/AMB/4BY+E+sahrFjqD6ndSXDRyIEL44BBzXd1g+E/DNr4ZguIrOaaVZ2DMZccYGOMD3rer5LMatKriZzoK0Xtpbp2PmsdUp1K8p0fhe3ToFeXftA/wDIsad/1+D/ANAavUa8u/aB/wCRY07/AK/B/wCgNXocNf8AI0oev6M8XNP90n6Hg1FFFfuJ8GFFFFABRRRQAUUUUAFFFFAHvP7P3/Isaj/1+H/0Ba9Rr5N0XxNrOiW7waTqM1rC7b2VMYLYxnkewrQ/4T/xX/0HLr8l/wAK/O824PxWOxlTEwnFKTvre/5H0eDzqlQoxpSi7r0/zPqKivl3/hP/ABX/ANBy6/Jf8KP+E/8AFf8A0HLr8l/wrzv9Qsb/AM/Ifj/kdX+sFD+V/h/mfUVFfLv/AAn/AIr/AOg5dfkv+FH/AAn/AIr/AOg5dfkv+FH+oWN/5+Q/H/IP9YKH8r/D/M+oqK+Xf+E/8V/9By6/Jf8ACj/hP/Ff/QcuvyX/AAo/1Cxv/PyH4/5B/rBQ/lf4f5n1FRXy7/wn/iv/AKDl1+S/4Uf8J/4r/wCg5dfkv+FH+oWN/wCfkPx/yD/WCh/K/wAP8z6ior5d/wCE/wDFf/QcuvyX/Cj/AIT/AMV/9By6/Jf8KP8AULG/8/Ifj/kH+sFD+V/h/mfUVeXftA/8ixp3/X4P/QGry7/hP/Ff/QcuvyX/AArP1rxNrOt26QatqM11Cjb1V8YDYxnge5r0cp4PxWBxlPEznFqLvpe/5HLjM6pV6MqUYu79P8zHooor9EPnAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigD//Z",
  "medier": [
   {
    "id": "web0",
    "type": "bilde",
    "sti": "images/eksempel/web1.jpg",
    "poster": "",
    "tekst": "",
    "rekkefolge": 0
   },
   {
    "id": "web1",
    "type": "bilde",
    "sti": "images/eksempel/web2.jpg",
    "poster": "",
    "tekst": "",
    "rekkefolge": 1
   },
   {
    "id": "web2",
    "type": "bilde",
    "sti": "images/eksempel/web3.jpg",
    "poster": "",
    "tekst": "",
    "rekkefolge": 2
   }
  ]
 },
 {
  "id": "eks-ki",
  "eier": null,
  "slug": "ki-eksempel",
  "tittel": "GJETT TEGNINGEN",
  "undertittel": "En maskin som lærer å kjenne igjen strektegninger",
  "trinn": "Vg2",
  "kategorier": [
   "KI",
   "Programmering"
  ],
  "verktoy": "Python",
  "laget_av": "Eksempelprosjekt",
  "aar": "2026",
  "tekst": "Dette er et eksempel som viser hvordan et prosjekt kan se ut. Det forsvinner når siden kobles til databasen.\n\nHer forteller elevene hva de har laget, hvordan de gikk frem, hva som var vanskelig, og hva de er mest fornøyd med.",
  "lenke": "",
  "forside": "images/eksempel/ki1.jpg",
  "samtykke": true,
  "status": "publisert",
  "utvalgt": false,
  "tilbakemelding": "",
  "publisert_dato": "2026-12-16T10:00:00Z",
  "oppdatert": "2026-12-16T10:00:00Z",
  "mini": "data:image/jpeg;base64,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",
  "medier": [
   {
    "id": "ki0",
    "type": "bilde",
    "sti": "images/eksempel/ki1.jpg",
    "poster": "",
    "tekst": "",
    "rekkefolge": 0
   },
   {
    "id": "ki1",
    "type": "bilde",
    "sti": "images/eksempel/ki2.jpg",
    "poster": "",
    "tekst": "",
    "rekkefolge": 1
   },
   {
    "id": "ki2",
    "type": "bilde",
    "sti": "images/eksempel/ki3.jpg",
    "poster": "",
    "tekst": "",
    "rekkefolge": 2
   }
  ]
 },
 {
  "id": "eks-vr",
  "eier": null,
  "slug": "vr-eksempel",
  "tittel": "ROM 2.0",
  "undertittel": "Klasserommet i virtuell virkelighet",
  "trinn": "Vg2",
  "kategorier": [
   "3D og VR",
   "Design"
  ],
  "verktoy": "Blender, Unity",
  "laget_av": "Eksempelprosjekt",
  "aar": "2026",
  "tekst": "Dette er et eksempel som viser hvordan et prosjekt kan se ut. Det forsvinner når siden kobles til databasen.\n\nHer forteller elevene hva de har laget, hvordan de gikk frem, hva som var vanskelig, og hva de er mest fornøyd med.",
  "lenke": "",
  "forside": "images/eksempel/vr1.jpg",
  "samtykke": true,
  "status": "publisert",
  "utvalgt": false,
  "tilbakemelding": "",
  "publisert_dato": "2026-12-15T10:00:00Z",
  "oppdatert": "2026-12-15T10:00:00Z",
  "mini": "data:image/jpeg;base64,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",
  "medier": [
   {
    "id": "vr0",
    "type": "bilde",
    "sti": "images/eksempel/vr1.jpg",
    "poster": "",
    "tekst": "",
    "rekkefolge": 0
   },
   {
    "id": "vr1",
    "type": "bilde",
    "sti": "images/eksempel/vr2.jpg",
    "poster": "",
    "tekst": "",
    "rekkefolge": 1
   },
   {
    "id": "vr2",
    "type": "bilde",
    "sti": "images/eksempel/vr3.jpg",
    "poster": "",
    "tekst": "",
    "rekkefolge": 2
   }
  ]
 }
];
