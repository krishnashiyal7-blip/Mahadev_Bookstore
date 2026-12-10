function commerceCover(subject, accent, subtitle="CLASS XII"){
  const xmlText=value=>String(value).replace(/[&<>"]/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[char]));
  const words=subject.toUpperCase().split(" ");
  const lines=[];
  let line="";
  words.forEach(word=>{if(line&&`${line} ${word}`.length>14){lines.push(line);line=word}else line=line?`${line} ${word}`:word});
  if(line)lines.push(line);
  const [secondary,highlight]=({
    Accountancy:["#F2C14E","#2A9D8F"],
    "Business Studies":["#F77F00","#F6BD60"],
    Economics:["#F4A261","#F6D55C"],
    Statistics:["#F25F5C","#7BD389"],
    English:["#F4A261","#2A9D8F"],
    "Applied Mathematics":["#4CC9F0","#F72585"],
    Entrepreneurship:["#D62828","#FCBF49"],
    "Informatics Practices":["#00B4D8","#90BE6D"]
  })[subject]||["#F4A261","#F6D55C"];
  const title=lines.map((part,index)=>`<tspan x="300" dy="${index===0?0:64}">${xmlText(part)}</tspan>`).join("");
  const titleY=250-(lines.length-1)*32;
  const titleFont=Math.min(54,Math.floor(650/Math.max(...lines.map(part=>part.length))));
  const artwork=subject==="English"
    ?`<g transform="translate(155 440)" stroke="${accent}" fill="none" stroke-width="8"><path d="M12 30c54-22 108-14 145 12v150c-42-26-91-32-145-12V30Zm290 0c-54-22-108-14-145 12v150c42-26 91-32 145-12V30Z" fill="#F5EBDD"/><path d="M157 42v150M36 72c34-10 67-8 96 4m-96 24c34-10 67-8 96 4m72-28c34-12 67-14 96-4m-96 28c34-12 67-14 96-4"/></g>`
    :subject==="Accountancy"
      ?`<g transform="translate(170 438)" stroke="${accent}" fill="none" stroke-width="7"><rect x="12" y="14" width="310" height="194" rx="8" fill="#F5EBDD"/><path d="M12 65h310M12 113h310M12 161h310M116 14v194m105-194v194" stroke="#172D4D"/><path d="m38 88 17 17 32-35m56 33h44m-44 48h44m60-84 16 16 31-34"/></g>`
      :subject==="Informatics Practices"
        ?`<g transform="translate(160 442)" stroke="${accent}" fill="none" stroke-width="8"><rect x="10" y="12" width="330" height="190" rx="12" fill="#F5EBDD"/><path d="M10 55h330m-283 38-35 22 35 22m47-44 35 22-35 22m61 14h79" stroke="#172D4D"/><circle cx="37" cy="34" r="5" fill="${accent}"/><circle cx="60" cy="34" r="5" fill="${accent}"/></g>`
        :`<g transform="translate(170 430)" stroke="${accent}" fill="none" stroke-width="8"><path d="M0 180h330M20 155V55h52v100m22 0V20h52v135m22 0V82h52v73m22 0V42h52v113"/><path d="m18 118 70-52 72 22 75-58 78 28" stroke="${highlight}" stroke-width="9"/><circle cx="18" cy="118" r="8" fill="#172D4D"/><circle cx="88" cy="66" r="8" fill="${highlight}"/><circle cx="160" cy="88" r="8" fill="#172D4D"/><circle cx="235" cy="30" r="8" fill="${highlight}"/><circle cx="313" cy="58" r="8" fill="#172D4D"/></g>`;
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800"><defs><linearGradient id="cover" x2="1" y2="1"><stop stop-color="${accent}"/><stop offset="1" stop-color="${secondary}"/></linearGradient></defs><rect width="600" height="800" fill="url(%23cover)"/><path d="M94 18h488v150L94 350z" fill="${highlight}" opacity=".88"/><path d="M94 470 582 320v462H94z" fill="${accent}"/><rect x="18" y="18" width="564" height="764" fill="none" stroke="#172D4D" stroke-width="12"/><path d="M18 18h76v764H18z" fill="#172D4D"/><path d="M94 18v764" stroke="${highlight}" stroke-width="7"/><text x="338" y="95" text-anchor="middle" fill="#F5EBDD" font-family="Arial,sans-serif" font-size="21" font-weight="700" letter-spacing="5">MAHADEV ACADEMIC</text><path d="M155 132h290" stroke="#172D4D" stroke-width="5"/><rect x="112" y="150" width="438" height="250" rx="18" fill="#F5EBDD" stroke="#172D4D" stroke-width="4"/><path d="M112 150h438v18H112z" fill="${highlight}"/><text x="338" y="${titleY}" text-anchor="middle" fill="#172D4D" font-family="Georgia,serif" font-size="${titleFont}" font-weight="700">${title}</text><text x="338" y="${titleY+lines.length*64+3}" text-anchor="middle" fill="#172D4D" font-family="Arial,sans-serif" font-size="21" font-weight="700" letter-spacing="4">${xmlText(subtitle)}</text>${artwork}<path d="M150 690h360" stroke="#F5EBDD" stroke-width="4"/><text x="330" y="738" text-anchor="middle" fill="#F5EBDD" font-family="Arial,sans-serif" font-size="19" letter-spacing="3">LEARN | PRACTICE | EXCEL</text></svg>`;
  const themedSvg=svg.replace(/#172D4D/gi,"#142B4A").replace(/#F5EBDD/gi,"#F5F0E6").replace(/#C9994B/gi,"#C49A55");
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(themedSvg)}`;
}
function generalKnowledgeCover(title,palette,motif){
  const {accent,secondary,paper}=palette;
  const xmlText=value=>String(value).replace(/[&<>"]/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[char]));
  const illustrations={
    globe:`<g fill="none" stroke="#172D4D" stroke-width="9"><circle cx="400" cy="480" r="143" fill="${paper}"/><ellipse cx="400" cy="480" rx="66" ry="143"/><path d="M259 480h282M283 410h234M283 550h234"/></g><path d="M348 432c28-38 62-34 74-8l-18 25 27 16-14 40-45-8-24 23-22-35 22-18Z" fill="${accent}"/><circle cx="462" cy="520" r="12" fill="${secondary}"/>`,
    current:`<g transform="translate(205 335)"><rect width="390" height="300" rx="12" fill="${paper}" stroke="#172D4D" stroke-width="9"/><rect x="28" y="27" width="334" height="48" rx="5" fill="${accent}"/><path d="M32 108h142M32 137h142M32 166h142M32 195h142" stroke="#172D4D" stroke-width="11" stroke-linecap="round"/><rect x="217" y="105" width="144" height="112" rx="5" fill="${secondary}"/><path d="m233 196 33-43 27 25 25-42 28 60" fill="none" stroke="${accent}" stroke-width="12"/><path d="M32 244h330M32 270h270" stroke="#172D4D" stroke-width="8" opacity=".55"/></g>`,
    science:`<g fill="none" stroke="${accent}" stroke-width="12"><ellipse cx="400" cy="480" rx="172" ry="67"/><ellipse cx="400" cy="480" rx="172" ry="67" transform="rotate(60 400 480)"/><ellipse cx="400" cy="480" rx="172" ry="67" transform="rotate(120 400 480)"/></g><circle cx="400" cy="480" r="30" fill="#172D4D"/><circle cx="540" cy="480" r="15" fill="#172D4D"/><circle cx="316" cy="343" r="15" fill="#172D4D"/>`,
    technology:`<g fill="none" stroke="#172D4D" stroke-width="12" stroke-linecap="round"><path d="M400 322v91m0 0-98 70m98-70 101 70M302 483v97m0-97-93-72m93 72-93 72m292-72v97m0-97 93-72m-93 72 93 72"/><path d="M331 413h138M302 580h196"/></g><g fill="${paper}" stroke="${accent}" stroke-width="11"><circle cx="400" cy="310" r="34"/><circle cx="201" cy="410" r="34"/><circle cx="599" cy="410" r="34"/><circle cx="201" cy="580" r="34"/><circle cx="599" cy="580" r="34"/><rect x="331" y="408" width="138" height="145" rx="24"/></g><path d="m370 454-26 27 26 27m60-54 26 27-26 27m-13-61-32 68" fill="none" stroke="#172D4D" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`,
    computer:`<g transform="translate(184 350)"><rect width="432" height="270" rx="22" fill="#172D4D"/><rect x="20" y="20" width="392" height="222" rx="10" fill="${secondary}"/><path d="m117 90-44 38 44 38m126-76 44 38-44 38m-27-88-46 100" fill="none" stroke="${accent}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/><path d="M216 270v51m-85 0h170" stroke="#172D4D" stroke-width="18" stroke-linecap="round"/></g>`,
    history:`<g transform="translate(190 332)" fill="${paper}" stroke="#172D4D" stroke-width="9"><path d="M24 111 210 12l186 99v30H24z" fill="${accent}"/><path d="M49 141h322v24H49z"/><path d="M66 166h55v205H66zm111 0h55v205h-55zm111 0h55v205h-55z"/><path d="M33 371h340v31H33z"/></g><circle cx="400" cy="508" r="39" fill="none" stroke="${secondary}" stroke-width="12"/><circle cx="400" cy="508" r="8" fill="#172D4D"/><path d="M400 469v78m-39-39h78m-66-27 54 54m0-54-54 54" stroke="#172D4D" stroke-width="5"/>`,
    geography:`<circle cx="575" cy="385" r="47" fill="${accent}"/><path d="m138 606 150-213 101 137 86-108 187 184Z" fill="${secondary}" stroke="#172D4D" stroke-width="10" stroke-linejoin="round"/><path d="m230 478 58-85 50 68-34-12-28 25zm206-9 39-47 41 50-26-12-19 18z" fill="${paper}"/><path d="M138 606c70-27 132-28 197-1s126 25 198 0 91-25 129-9" fill="none" stroke="${accent}" stroke-width="12"/><path d="M196 649c71-22 132-20 194 0m-157 34c65-18 111-16 171 1" fill="none" stroke="#172D4D" stroke-width="6" opacity=".48"/>`,
    awareness:`<g transform="translate(205 340)"><rect x="45" y="34" width="290" height="274" rx="18" fill="${paper}" stroke="#172D4D" stroke-width="10"/><path d="M91 105h198M91 159h198M91 213h198" stroke="#172D4D" stroke-width="10" stroke-linecap="round" opacity=".45"/><path d="m70 105 13 13 25-29m-38 83 13 13 25-29m-38 83 13 13 25-29" fill="none" stroke="${accent}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><circle cx="310" cy="266" r="71" fill="${secondary}" stroke="#172D4D" stroke-width="10"/><path d="m360 317 73 73" stroke="#172D4D" stroke-width="20" stroke-linecap="round"/><text x="310" y="289" text-anchor="middle" fill="${accent}" font-family="Georgia,serif" font-size="67" font-weight="700">?</text></g>`
  };
  const words=title.toUpperCase().split(" ");
  const lines=[];
  let line="";
  words.forEach(word=>{if(line&&`${line} ${word}`.length>17){lines.push(line);line=word}else line=line?`${line} ${word}`:word});
  if(line)lines.push(line);
  const titleMarkup=lines.map((part,index)=>`<tspan x="400" dy="${index===0?0:66}">${xmlText(part)}</tspan>`).join("");
  const titleY=786-(lines.length-1)*30;
  const titleFont=Math.min(64,Math.floor(900/Math.max(...lines.map(part=>part.length))));
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1100" viewBox="0 0 800 1100"><defs><linearGradient id="paper" x2="1" y2="1"><stop stop-color="${paper}"/><stop offset="1" stop-color="${secondary}"/></linearGradient><filter id="cover-shadow" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="12" stdDeviation="10" flood-color="#172D4D" flood-opacity=".18"/></filter></defs><rect width="800" height="1100" fill="url(#paper)"/><path d="M105 230 710 160v475L105 780Z" fill="${secondary}" opacity=".22"/><circle cx="680" cy="280" r="104" fill="${accent}" opacity=".16"/><rect x="25" y="25" width="750" height="1050" fill="none" stroke="#172D4D" stroke-width="18"/><path d="M25 25h75v1050H25z" fill="#172D4D"/><path d="M101 25v1050" stroke="${accent}" stroke-width="8"/><rect x="145" y="62" width="570" height="76" rx="8" fill="#172D4D"/><text x="430" y="111" text-anchor="middle" fill="#F5EBDD" font-family="Arial,sans-serif" font-size="23" font-weight="700" letter-spacing="4">MAHADEV STUDY EDITIONS</text><text x="400" y="199" text-anchor="middle" fill="#172D4D" font-family="Arial,sans-serif" font-size="19" font-weight="700" letter-spacing="5">GENERAL KNOWLEDGE SERIES</text><g filter="url(#cover-shadow)">${illustrations[motif]}</g><path d="M155 690h490" stroke="${accent}" stroke-width="5"/><rect x="125" y="704" width="550" height="280" rx="18" fill="${secondary}" opacity=".56"/><path d="M158 716h484" stroke="${accent}" stroke-width="5"/><text x="400" y="${titleY}" text-anchor="middle" fill="#172D4D" font-family="Georgia,serif" font-size="${titleFont}" font-weight="700">${titleMarkup}</text><text x="400" y="${titleY+lines.length*66+28}" text-anchor="middle" fill="#172D4D" font-family="Arial,sans-serif" font-size="21" font-weight="700" letter-spacing="3">STUDY · UNDERSTAND · EXCEL</text><path d="M160 1005h480" stroke="${accent}" stroke-width="5"/><text x="400" y="1040" text-anchor="middle" fill="#172D4D" font-family="Arial,sans-serif" font-size="16" letter-spacing="3">LEARN WITH CONFIDENCE</text></svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}
function coverMotif(book){
  const topic=`${book.title} ${book.subject||""}`.toLowerCase();
  const subjects=[
    [/\b(accountancy|accounting|ledger)\b/,"accounts"],
    [/\b(current affairs|yearbook)\b/,"news"],
    [/\b(history|historical)\b/,"history"],
    [/\b(geography|environment|waste management)\b/,"geography"],
    [/\b(statistics|statistical|data analytics|data mining|data warehousing)\b/,"analytics"],
    [/\b(artificial intelligence|machine learning|deep learning|natural language processing)\b/,"intelligence"],
    [/\b(database|dbms|sql|pl\/sql)\b/,"database"],
    [/\b(network|internet|data communication)\b/,"network"],
    [/\b(security|cyber)\b/,"security"],
    [/\b(web|html|php)\b/,"web"],
    [/\bcloud\b/,"cloud"],
    [/\b(mobile|android)\b/,"mobile"],
    [/\b(system analysis|systems analysis|software engineering|operating system|unix|shell)\b/,"systems"],
    [/\b(data structures?|data and file structure|file structure|algorithm|compiler|computation)\b/,"algorithms"],
    [/\b(graphics|photoshop|multimedia)\b/,"graphics"],
    [/\b(architecture|organization|organisation|digital logic)\b/,"architecture"],
    [/\b(mathematics|mathematical|numerical|discrete|calculus)\b/,"mathematics"],
    [/\b(english|communication|literature)\b/,"language"],
    [/\beconomics?\b/,"economics"],
    [/\b(business|marketing|entrepreneur|management|project)\b/,"business"],
    [/\b(science|biology|physics|chemistry)\b/,"science"],
    [/\b(general awareness)\b/,"awareness"],
    [/\b(general knowledge)\b/,"knowledge"],
    [/\b(computer awareness|computer knowledge|computer fundamentals|computer basics)\b/,"computers"],
    [/\b(technology|innovation)\b/,"technology"],
    [/\b(programming|python|java|computer|informatics|software)\b/,"computing"]
  ];
  const match=subjects.find(([pattern])=>pattern.test(topic));
  if(match)return match[1];
  return ["BCA","MCA"].includes(book.category)?"computing":"knowledge";
}
function subjectBookCover(book,index,edition){
  const xml=value=>String(value).replace(/[&<>"]/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[char]));
  const hue=(index*137.508)%360;
  const alternateHue=(hue+57)%360;
  const accent=`hsl(${hue.toFixed(1)} 74% 35%)`;
  const secondary=`hsl(${alternateHue.toFixed(1)} 82% 76%)`;
  const paper=`hsl(${((hue+12)%360).toFixed(1)} 44% 95%)`;
  const motif=coverMotif(book);
  const illustrations={
    accounts:`<g transform="translate(170 275)"><rect x="25" y="12" width="330" height="250" rx="14" fill="${paper}" stroke="#172D4D" stroke-width="10"/><path d="M75 85h220M75 135h220M75 185h220M145 60v150m80-150v150" stroke="${accent}" stroke-width="8"/><path d="m88 105 18 18 32-37m92 88 18 18 32-37" fill="none" stroke="#172D4D" stroke-width="10"/><circle cx="312" cy="228" r="44" fill="${secondary}" stroke="#172D4D" stroke-width="7"/><path d="M312 202v52m-18-26h36" stroke="#172D4D" stroke-width="8"/></g>`,
    business:`<g transform="translate(150 280)" fill="none" stroke="#172D4D" stroke-width="10"><path d="M28 282h390M62 275V132h85v143m26 0V72h91v203m30 0V164h82v111"/><path d="m55 124 90-62 86 37 81-75 98 27" stroke="${accent}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/><circle cx="55" cy="124" r="13" fill="${secondary}"/><circle cx="231" cy="99" r="13" fill="${secondary}"/><circle cx="312" cy="24" r="13" fill="${secondary}"/></g>`,
    economics:`<g transform="translate(176 292)"><path d="M35 250h340" stroke="#172D4D" stroke-width="12"/><rect x="65" y="165" width="57" height="85" rx="8" fill="${secondary}" stroke="#172D4D" stroke-width="7"/><rect x="163" y="115" width="57" height="135" rx="8" fill="${accent}" stroke="#172D4D" stroke-width="7"/><rect x="261" y="58" width="57" height="192" rx="8" fill="${secondary}" stroke="#172D4D" stroke-width="7"/><path d="m48 134 100-53 77 19 105-68" fill="none" stroke="#172D4D" stroke-width="11"/><circle cx="48" cy="134" r="13" fill="${accent}"/><circle cx="330" cy="32" r="13" fill="${accent}"/></g>`,
    analytics:`<g transform="translate(165 285)"><circle cx="208" cy="139" r="116" fill="${secondary}" stroke="#172D4D" stroke-width="9"/><path d="M208 23v116l102 54A116 116 0 0 0 208 23Z" fill="${accent}" stroke="#172D4D" stroke-width="8"/><path d="M208 139 126 222" stroke="#172D4D" stroke-width="8"/><rect x="41" y="270" width="47" height="50" fill="${accent}"/><rect x="113" y="242" width="47" height="78" fill="${secondary}"/><rect x="185" y="208" width="47" height="112" fill="${accent}"/><path d="M24 321h314" stroke="#172D4D" stroke-width="9"/></g>`,
    mathematics:`<g transform="translate(155 275)" fill="none" stroke="#172D4D" stroke-width="10"><path d="M55 275 206 30l153 245Zm0 0 252-140m-117-105v245"/><circle cx="206" cy="161" r="116" stroke="${accent}" stroke-width="8"/><circle cx="206" cy="161" r="15" fill="${secondary}"/><path d="M44 310h326M65 45h56m215 197h46" stroke="${accent}" stroke-width="8" stroke-linecap="round"/><circle cx="206" cy="161" r="4" fill="#172D4D"/></g>`,
    language:`<g transform="translate(150 290)"><path d="M35 60c70-28 132-18 180 16v200c-50-36-112-43-180-16Zm360 0c-70-28-132-18-180 16v200c50-36 112-43 180-16Z" fill="${paper}" stroke="#172D4D" stroke-width="10" stroke-linejoin="round"/><path d="M215 78v198M70 115c42-12 81-8 116 8m-116 32c42-12 81-8 116 8m144-48c42-16 81-20 116-8m-116 40c42-16 81-20 116-8" stroke="${accent}" stroke-width="8" stroke-linecap="round"/><path d="m395 52 28 28-86 94-35 10 10-35z" fill="${secondary}" stroke="#172D4D" stroke-width="7"/></g>`,
    history:`<g transform="translate(170 260)"><path d="M25 117 205 18l180 99v31H25z" fill="${accent}" stroke="#172D4D" stroke-width="9"/><path d="M52 150h326v28H52zm20 28h55v178H72zm111 0h55v178h-55zm111 0h55v178h-55zM35 356h360v30H35z" fill="${paper}" stroke="#172D4D" stroke-width="8"/><circle cx="205" cy="202" r="42" fill="${secondary}" stroke="#172D4D" stroke-width="8"/><path d="M205 160v84m-42-42h84m-72-30 60 60m0-60-60 60" stroke="#172D4D" stroke-width="5"/></g>`,
    geography:`<g><circle cx="390" cy="420" r="133" fill="${paper}" stroke="#172D4D" stroke-width="10"/><ellipse cx="390" cy="420" rx="64" ry="133" fill="none" stroke="${accent}" stroke-width="8"/><path d="M261 420h258M284 355h212m-212 130h212" fill="none" stroke="#172D4D" stroke-width="7"/><path d="m293 388 27-35 37 9 23 34-32 18-11 38-35-20zm117-5 24-21 39 15 15 34-36 15-12 32-27-33z" fill="${accent}"/><path d="M247 568c55-24 110-24 165 0s110 24 165 0" fill="none" stroke="${accent}" stroke-width="11"/></g>`,
    news:`<g transform="translate(160 285)"><rect x="22" y="18" width="355" height="300" rx="12" fill="${paper}" stroke="#172D4D" stroke-width="10"/><path d="M53 63h294" stroke="${accent}" stroke-width="19"/><path d="M56 104h138m-138 29h138m-138 29h138m-138 29h138" stroke="#172D4D" stroke-width="9" stroke-linecap="round"/><rect x="217" y="99" width="130" height="109" fill="${secondary}" stroke="#172D4D" stroke-width="6"/><path d="m230 190 34-46 28 24 25-35 19 57" fill="none" stroke="${accent}" stroke-width="10"/><path d="M55 240h290m-290 26h240" stroke="#172D4D" stroke-width="8" opacity=".55"/></g>`,
    science:`<g fill="none" stroke="${accent}" stroke-width="12"><ellipse cx="360" cy="425" rx="176" ry="67"/><ellipse cx="360" cy="425" rx="176" ry="67" transform="rotate(60 360 425)"/><ellipse cx="360" cy="425" rx="176" ry="67" transform="rotate(120 360 425)"/></g><circle cx="360" cy="425" r="30" fill="#172D4D"/><circle cx="506" cy="425" r="17" fill="${secondary}"/><circle cx="275" cy="282" r="17" fill="${secondary}"/>`,
    intelligence:`<g stroke="#172D4D" stroke-width="8" fill="none"><path d="M185 335 330 295m-145 40 20 154m-20-154 165 141m0-181 165 40m-165-40-20 194m20-194-165 141m0 0 145 40m0-40 165 0m-165 0 20 53"/></g><g fill="${secondary}" stroke="#172D4D" stroke-width="7"><circle cx="185" cy="335" r="24"/><circle cx="350" cy="295" r="24"/><circle cx="515" cy="335" r="24"/><circle cx="205" cy="489" r="24"/><circle cx="370" cy="476" r="24"/><circle cx="535" cy="489" r="24"/><circle cx="350" cy="570" r="24"/></g><circle cx="370" cy="420" r="55" fill="${accent}" stroke="#172D4D" stroke-width="8"/>`,
    database:`<g transform="translate(180 270)"><ellipse cx="180" cy="54" rx="145" ry="48" fill="${secondary}" stroke="#172D4D" stroke-width="9"/><path d="M35 54v224c0 27 65 49 145 49s145-22 145-49V54" fill="${paper}" stroke="#172D4D" stroke-width="9"/><path d="M35 128c0 27 65 49 145 49s145-22 145-49m-290 76c0 27 65 49 145 49s145-22 145-49" fill="none" stroke="${accent}" stroke-width="9"/><ellipse cx="180" cy="54" rx="145" ry="48" fill="none" stroke="#172D4D" stroke-width="9"/></g>`,
    network:`<g fill="none" stroke="#172D4D" stroke-width="9"><path d="M178 340 350 280l188 75M178 340l40 180 181 61 139-226M350 280l49 301m139-226-139 226M218 520l320-165"/></g><g fill="${secondary}" stroke="${accent}" stroke-width="9"><circle cx="178" cy="340" r="34"/><circle cx="350" cy="280" r="34"/><circle cx="538" cy="355" r="34"/><circle cx="218" cy="520" r="34"/><circle cx="399" cy="581" r="34"/><circle cx="538" cy="355" r="18"/></g>`,
    security:`<g transform="translate(220 250)"><path d="M140 25 300 88v132c0 110-70 190-160 230C50 410-20 330-20 220V88z" fill="${secondary}" stroke="#172D4D" stroke-width="12"/><rect x="78" y="205" width="124" height="100" rx="18" fill="${paper}" stroke="${accent}" stroke-width="10"/><path d="M103 205v-40a37 37 0 0 1 74 0v40m-37 45v22" fill="none" stroke="#172D4D" stroke-width="12" stroke-linecap="round"/></g>`,
    web:`<g transform="translate(150 285)"><rect x="25" y="30" width="390" height="270" rx="18" fill="${paper}" stroke="#172D4D" stroke-width="10"/><path d="M25 80h390" stroke="#172D4D" stroke-width="10"/><circle cx="58" cy="55" r="9" fill="${accent}"/><circle cx="92" cy="55" r="9" fill="${secondary}"/><path d="m124 146-43 39 43 39m172-78 43 39-43 39m-42-91-48 103" fill="none" stroke="${accent}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path d="M82 337h276m-223 0v45m170-45v45" stroke="#172D4D" stroke-width="11" stroke-linecap="round"/></g>`,
    cloud:`<g><path d="M230 490a91 91 0 0 1 11-180 132 132 0 0 1 251 44 82 82 0 0 1-12 164H239a90 90 0 0 1-9-28Z" fill="${secondary}" stroke="#172D4D" stroke-width="10"/><rect x="300" y="405" width="130" height="106" rx="12" fill="${paper}" stroke="${accent}" stroke-width="9"/><path d="M330 438h70m-70 30h70" stroke="#172D4D" stroke-width="8" stroke-linecap="round"/><path d="M365 512v62m-100 0h200m-164-1v38m128-38v38" stroke="#172D4D" stroke-width="9"/></g>`,
    mobile:`<g transform="translate(255 230)"><rect x="0" y="0" width="210" height="380" rx="32" fill="#172D4D"/><rect x="16" y="25" width="178" height="318" rx="18" fill="${secondary}"/><circle cx="105" cy="362" r="9" fill="${paper}"/><path d="M48 115h114M48 158h114M48 201h80" stroke="#172D4D" stroke-width="10" stroke-linecap="round"/><circle cx="105" cy="270" r="40" fill="${accent}"/><path d="m84 270 15 15 29-34" fill="none" stroke="${paper}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></g>`,
    technology:`<g transform="translate(160 275)"><rect x="125" y="80" width="185" height="185" rx="24" fill="${secondary}" stroke="#172D4D" stroke-width="10"/><path d="M170 125h95v95h-95z" fill="${paper}" stroke="${accent}" stroke-width="9"/><path d="M190 160h55m-55 27h55m-55 27h35" stroke="#172D4D" stroke-width="9" stroke-linecap="round"/><path d="M218 80V25m0 295v-55M125 172H70m295 0h-55m-244-71 39 39m226 64 39 39m-304 0 39-39m226-64 39-39" fill="none" stroke="#172D4D" stroke-width="10" stroke-linecap="round"/><circle cx="218" cy="25" r="14" fill="${accent}"/><circle cx="218" cy="320" r="14" fill="${accent}"/><circle cx="70" cy="172" r="14" fill="${accent}"/><circle cx="365" cy="172" r="14" fill="${accent}"/></g>`,
    computers:`<g transform="translate(145 290)"><rect x="30" y="20" width="410" height="260" rx="20" fill="#172D4D"/><rect x="50" y="40" width="370" height="220" rx="10" fill="${secondary}"/><path d="M155 103h160m-160 43h160m-160 43h100" stroke="${accent}" stroke-width="14" stroke-linecap="round"/><path d="M5 300h460l-45 54H50z" fill="${paper}" stroke="#172D4D" stroke-width="10" stroke-linejoin="round"/><circle cx="365" cy="184" r="17" fill="${accent}"/></g>`,
    systems:`<g transform="translate(155 270)"><rect x="15" y="25" width="385" height="88" rx="14" fill="${secondary}" stroke="#172D4D" stroke-width="9"/><rect x="15" y="145" width="385" height="88" rx="14" fill="${paper}" stroke="#172D4D" stroke-width="9"/><rect x="15" y="265" width="385" height="88" rx="14" fill="${secondary}" stroke="#172D4D" stroke-width="9"/><circle cx="67" cy="69" r="13" fill="${accent}"/><circle cx="67" cy="189" r="13" fill="${accent}"/><circle cx="67" cy="309" r="13" fill="${accent}"/><path d="M108 68h247m-247 120h247m-247 120h247" stroke="#172D4D" stroke-width="9" stroke-linecap="round"/><path d="M210 114v31m80 88v32" stroke="${accent}" stroke-width="9"/></g>`,
    algorithms:`<g fill="none" stroke="#172D4D" stroke-width="9"><path d="M360 280v72m0 0-130 70m130-70 130 70m-260 0v70m0-70-90 60m90-60 90 60m170-60v70m0-70-90 60m90-60 90 60"/></g><g fill="${secondary}" stroke="${accent}" stroke-width="9"><circle cx="360" cy="270" r="35"/><circle cx="230" cy="422" r="30"/><circle cx="490" cy="422" r="30"/><circle cx="140" cy="502" r="25"/><circle cx="320" cy="502" r="25"/><circle cx="400" cy="502" r="25"/><circle cx="580" cy="502" r="25"/></g>`,
    graphics:`<g transform="translate(170 290)"><rect x="15" y="20" width="355" height="250" rx="18" fill="${paper}" stroke="#172D4D" stroke-width="10"/><circle cx="112" cy="112" r="48" fill="${accent}"/><path d="M112 64v48l41 24a48 48 0 0 0-41-72Z" fill="${secondary}" stroke="#172D4D" stroke-width="5"/><path d="M68 215h235m-235-43h160" stroke="#172D4D" stroke-width="10" stroke-linecap="round"/><path d="m293 24 74 74-145 145-70 20 20-70Z" fill="${secondary}" stroke="#172D4D" stroke-width="9"/></g>`,
    architecture:`<g transform="translate(155 285)"><rect x="25" y="25" width="370" height="270" rx="18" fill="${paper}" stroke="#172D4D" stroke-width="10"/><path d="M64 74h105v81H64zm187 0h105v81H251zM64 196h105v62H64zm187 0h105v62H251z" fill="${secondary}" stroke="${accent}" stroke-width="8"/><path d="M169 115h82m-134 40v41m187-41v41m-82-81v81" stroke="#172D4D" stroke-width="9"/><circle cx="211" cy="180" r="20" fill="${accent}" stroke="#172D4D" stroke-width="7"/></g>`,
    code:`<g transform="translate(150 280)"><rect x="20" y="22" width="395" height="255" rx="22" fill="#172D4D"/><rect x="38" y="40" width="359" height="216" rx="12" fill="${paper}"/><path d="m132 100-46 40 46 40m169-80 46 40-46 40m-39-98-44 118" fill="none" stroke="${accent}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/><path d="M210 277v50m-99 0h198" stroke="#172D4D" stroke-width="16" stroke-linecap="round"/><rect x="63" y="65" width="30" height="11" rx="5" fill="${secondary}"/><rect x="104" y="65" width="30" height="11" rx="5" fill="${accent}"/></g>`,
    awareness:`<g transform="translate(165 275)"><rect x="20" y="18" width="290" height="280" rx="20" fill="${paper}" stroke="#172D4D" stroke-width="10"/><path d="M75 95h185m-185 58h185m-185 58h185" stroke="#172D4D" stroke-width="10" stroke-linecap="round" opacity=".5"/><path d="m49 94 15 16 28-34m-43 91 15 16 28-34m-43 91 15 16 28-34" fill="none" stroke="${accent}" stroke-width="10" stroke-linejoin="round"/><circle cx="322" cy="275" r="66" fill="${secondary}" stroke="#172D4D" stroke-width="10"/><path d="m369 322 69 69" stroke="#172D4D" stroke-width="18" stroke-linecap="round"/></g>`,
    knowledge:`<g><circle cx="360" cy="420" r="150" fill="${secondary}" stroke="#172D4D" stroke-width="10"/><path d="M360 270c-77 0-140 63-140 140s63 140 140 140 140-63 140-140-63-140-140-140Zm-140 140h280m-140-140c-39 40-58 87-58 140s19 100 58 140m0-280c39 40 58 87 58 140s-19 100-58 140" fill="none" stroke="#172D4D" stroke-width="7"/><path d="m329 387 28-18 39 16-8 36-32 15-32-21z" fill="${accent}"/><path d="m258 460 28-25 34 12 11 39-37 25-28-16zm136-5 27-21 31 16-7 39-32 16-24-19z" fill="${accent}"/></g>`
  };
  const art=illustrations[motif]||illustrations.knowledge;
  const words=book.title.split(/\s+/);
  const lines=[];
  let line="";
  words.forEach(word=>{if(line&&`${line} ${word}`.length>19){lines.push(line);line=word}else line=line?`${line} ${word}`:word});
  if(line)lines.push(line);
  const titleMarkup=lines.map((part,lineIndex)=>`<tspan x="360" dy="${lineIndex===0?0:45}">${xml(part)}</tspan>`).join("");
  const titleY=672-(lines.length-1)*24;
  const titleFont=Math.min(52,Math.floor(850/Math.max(...lines.map(part=>part.length))));
  const editionLabel=edition||(book.semester?`${book.category} · SEMESTER ${book.semester}`:book.category);
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="720" height="960" viewBox="0 0 720 960"><defs><linearGradient id="cover-paper" x2="1" y2="1"><stop stop-color="${paper}"/><stop offset="1" stop-color="${secondary}"/></linearGradient><filter id="cover-shadow" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="10" stdDeviation="9" flood-color="#172D4D" flood-opacity=".22"/></filter></defs><rect width="720" height="960" fill="url(#cover-paper)"/><path d="M102 222 690 150v420L102 708Z" fill="${secondary}" opacity=".36"/><circle cx="${615-index%5*21}" cy="${275+index%4*17}" r="${80+index%5*9}" fill="${accent}" opacity=".16"/><rect x="20" y="20" width="680" height="920" rx="4" fill="none" stroke="#172D4D" stroke-width="16"/><path d="M20 20h75v920H20z" fill="#172D4D"/><path d="M96 20v920" stroke="${accent}" stroke-width="8"/><path d="M130 54h530v82H130z" fill="#172D4D"/><text x="395" y="108" text-anchor="middle" fill="#F5EBDD" font-family="Arial,sans-serif" font-size="24" font-weight="700" letter-spacing="4">MAHADEV BOOKS</text><text x="360" y="184" text-anchor="middle" fill="#172D4D" font-family="Arial,sans-serif" font-size="18" font-weight="700" letter-spacing="3">${xml(editionLabel.toUpperCase())}</text><g filter="url(#cover-shadow)">${art}</g><rect x="70" y="600" width="580" height="292" rx="16" fill="${paper}" stroke="${accent}" stroke-width="4"/><path d="M102 623h516" stroke="${accent}" stroke-width="7"/><text x="360" y="${titleY}" text-anchor="middle" fill="#172D4D" font-family="Georgia,serif" font-size="${titleFont}" font-weight="700">${titleMarkup}</text><text x="360" y="${titleY+lines.length*45+24}" text-anchor="middle" fill="#172D4D" font-family="Arial,sans-serif" font-size="17" font-weight="700" letter-spacing="2">STUDY · UNDERSTAND · EXCEL</text><path d="M103 862h514" stroke="#172D4D" stroke-width="3"/><text x="360" y="883" text-anchor="middle" fill="#172D4D" font-family="Arial,sans-serif" font-size="14" letter-spacing="3">LEARN WITH CONFIDENCE</text></svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}
function createSemesterBooks(category,entries){
  return entries.map(([semester,id,title,author,price,subject=title,description])=>({id,title,subject,author,category,semester,price,description:description||`A focused ${category} Semester ${semester} guide to ${title}, with clear explanations, examples, and practice for coursework and exams.`}));
}
const BOOKS = [
  {id:"accountancy",title:"Accountancy: Class 12",subject:"Accountancy",author:"T. S. Grewal",category:"12 COMMERCE",price:699,description:"Practice the principles and problems of Class 12 accountancy, including partnership accounts, company accounts, and financial statement analysis. Designed to support careful revision and exam preparation."},
  {id:"business-studies",title:"Business Studies: Class 12",subject:"Business Studies",author:"Poonam Gandhi",category:"12 COMMERCE",price:495,description:"A thorough guide to management principles, business environments, marketing, and finance. Clear explanations and chapter-based coverage make it easier to understand the world of business."},
  {id:"economics",title:"Introductory Economics",subject:"Economics",author:"Sandeep Garg",category:"12 COMMERCE",price:525,description:"Build a strong understanding of introductory macroeconomics and the Indian economy, from national income and money to government budgets and development. Helpful for classwork and revision alike."},
  {id:"statistics",title:"Statistics for Economics",subject:"Statistics",author:"S. P. Gupta",category:"12 COMMERCE",price:425,description:"Make sense of data with an accessible introduction to collection, presentation, averages, dispersion, correlation, and index numbers. A practical resource for building essential statistical skills."},
  {id:"english-core",title:"English Core: Class 12",subject:"English",author:"NCERT",category:"12 COMMERCE",price:325,description:"Build reading, writing, and literary analysis skills with the prescribed Class 12 English Core texts, including prose, poetry, and practical writing practice."},
  {id:"applied-mathematics",title:"Applied Mathematics: Class 12",subject:"Applied Mathematics",author:"R. D. Sharma",category:"12 COMMERCE",price:575,description:"Practice financial mathematics, algebra, calculus, probability, and statistics through applied problems relevant to commerce and everyday decision-making."},
  {id:"entrepreneurship",title:"Entrepreneurship: Class 12",subject:"Entrepreneurship",author:"CBSE Study Guide",category:"12 COMMERCE",price:399,description:"Explore entrepreneurial opportunities, business planning, enterprise development, and marketing with focused Class 12 learning and revision support."},
  {id:"informatics-practices",title:"Informatics Practices: Class 12",subject:"Informatics Practices",author:"Sumita Arora",category:"12 COMMERCE",price:499,description:"Learn data handling, Python programming, database concepts, and information technology applications through clear explanations and practical exercises."},
  ...createSemesterBooks("BCA",[
    [1,"bca-sem1-office-automation","Office Automation","S. K. Bansal",399],
    [1,"c-programming","C Programming","E. Balagurusamy",399,"C Programming","A clear, structured introduction to C programming, covering core concepts, control structures, functions, arrays, pointers, and practical problem-solving. A trusted foundation for students beginning their computer science journey."],
    [1,"bca-sem1-fundamental-computer-organisation","Fundamental of Computer Organisation","V. Rajaraman",449],
    [1,"bca-sem1-basic-mathematics","Basic Mathematics","B. S. Grewal",399],
    [1,"bca-sem1-english","English","P. C. Wren & H. Martin",299],
    [1,"bca-sem1-time-management","Time Management","Brian Tracy",349],
    [1,"bca-sem1-history-computer-india","History of Computer in India","V. Rajaraman",399],
    [2,"data-structures","Data Structures Using C","Reema Thareja",549,"Data Structures","Understand how data is organized and processed through approachable explanations of lists, stacks, queues, trees, graphs, and algorithms, with examples that build confidence in implementation."],
    [2,"bca-sem2-digital-logic","Digital Logic Design","M. Morris Mano",549,"Digital Logic","Learn number systems, Boolean algebra, logic gates, combinational circuits, and sequential design through clear examples and practice."],
    [2,"bca-sem2-computer-organization","Computer Organization and Architecture","William Stallings",699],
    [2,"bca-sem2-numerical-methods","Numerical Methods","S. S. Sastry",549],
    [2,"bca-sem2-unix-shell","Unix and Shell Programming","Yashavant Kanetkar",449],
    [2,"bca-sem2-business-communication","Business Communication","Meenakshi Raman",399],
    [2,"bca-sem2-web-designing","Web Designing","Jon Duckett",499,"Web Designing"],
    [2,"bca-sem2-c-programming-ii","C Programming-II","E. Balagurusamy",449,"C Programming-II"],
    [2,"bca-sem2-computer-organisation-ii","Fundamental of Computer Organisation-II","William Stallings",699,"Fundamental of Computer Organisation-II"],
    [2,"bca-sem2-basic-statistics","Basic Statistics","S. C. Gupta",399,"Basic Statistics"],
    [2,"bca-sem2-english-communication","English Communication","Meenakshi Raman & Sangeeta Sharma",399,"English Communication"],
    [2,"bca-sem2-internet-technology","Introduction to Internet Technology","Behrouz A. Forouzan",499,"Introduction to Internet Technology"],
    [2,"bca-sem2-environmental-science","Environmental Science","Erach Bharucha",299,"Environmental Science"],
    [3,"dbms","Database Management Systems","Raghu Ramakrishnan",475,"Database Management","Explore relational database concepts, SQL, data modelling, normalization, transactions, and system design. An excellent companion for learning how modern applications store and work with information."],
    [3,"bca-sem3-oop-cpp","Object-Oriented Programming with C++","E. Balagurusamy",499,"Object-Oriented Programming","Build programming skills with classes, objects, inheritance, polymorphism, and practical C++ examples."],
    [3,"bca-sem3-python-programming","Python Programming","Eric Matthes",599],
    [3,"bca-sem3-system-analysis","Systems Analysis and Design","Kenneth E. Kendall & Julie E. Kendall",799],
    [3,"bca-sem3-management-information-systems","Management Information Systems","Kenneth C. Laudon & Jane P. Laudon",899],
    [3,"bca-sem3-computer-architecture","Computer Architecture","M. Morris Mano",649],
    [3,"bca-sem3-cpp-programming","C++ Programming: From Problem Analysis to Program Design","D. S. Malik",699,"C++"],
    [3,"bca-sem3-data-file-structure","Data and File Structure","Reema Thareja",549],
    [3,"bca-sem3-operating-system","Operating System Concepts","Abraham Silberschatz, Peter B. Galvin & Greg Gagne",899,"Operating System"],
    [3,"bca-sem3-multimedia","Multimedia: Computing, Communications & Applications","Ralf Steinmetz & Klara Nahrstedt",799,"Multimedia"],
    [3,"bca-sem3-english-communication","Technical Communication: Principles and Practice","Meenakshi Raman & Sangeeta Sharma",399,"English Communication"],
    [3,"bca-sem3-photoshop","Adobe Photoshop Classroom in a Book","Andrew Faulkner & Conrad Chavez",899,"Photoshop"],
    [3,"bca-sem3-indian-business-models","Indian Models of Business","Francis Cherunilam",399],
    [4,"bca-sem4-operating-systems","Operating Systems","Abraham Silberschatz, Peter B. Galvin & Greg Gagne",899,"Operating Systems","Explore processes, memory, concurrency, file systems, and operating system design with a trusted academic reference."],
    [4,"bca-sem4-software-engineering","Software Engineering","Ian Sommerville",799,"Software Engineering","Understand software processes, requirements, architecture, testing, and maintenance with practical engineering methods."],
    [4,"bca-sem4-theory-computation","Theory of Computation","Michael Sipser",699],
    [4,"bca-sem4-web-programming","Web Programming","Jon Duckett",599],
    [4,"bca-sem4-computer-graphics","Computer Graphics","Donald Hearn & M. Pauline Baker",749],
    [4,"bca-sem4-cyber-security","Cyber Security Fundamentals","William Stallings",699],
    [4,"bca-sem4-system-analysis-design","System Analysis and Design","Alan Dennis, Barbara Haley Wixom & Roberta M. Roth",799],
    [4,"bca-sem4-cpp","C++ Primer","Stanley B. Lippman, Josée Lajoie & Barbara E. Moo",899,"C++"],
    [4,"bca-sem4-data-file-structure","Data Structures Using C++","D. S. Malik",649,"Data and File Structure"],
    [4,"bca-sem4-business-marketing","Marketing Management","Philip Kotler & Kevin Lane Keller",899,"Business Marketing"],
    [4,"bca-sem4-english-communication","English Communication Skills","Meenakshi Raman & Sangeeta Sharma",399,"English Communication"],
    [4,"bca-sem4-social-media-marketing","Social Media Marketing: A Strategic Approach","Melissa Barker, Donald Barker, Nicholas Bormann & Krista Neher",699,"Social Media Marketing"],
    [4,"bca-sem4-effective-waste-management","Effective Waste Management","George Tchobanoglous & Frank Kreith",649],
    [5,"computer-networks","Computer Networks","Andrew S. Tanenbaum",625,"Computer Networks","A student-friendly path through network architecture, protocols, the internet, and wireless systems. Learn the ideas behind how devices communicate, from fundamental models to real-world networks."],
    [5,"bca-sem5-web-technologies","Web Technologies","Uttam K. Roy",599,"Web Technologies","Explore the foundations of the web, HTML, CSS, JavaScript, client-server systems, and modern web development."],
    [5,"bca-sem5-information-security","Information Security","Mark Stamp",799],
    [5,"bca-sem5-software-testing","Software Testing","Glenford J. Myers, Corey Sandler & Tom Badgett",749],
    [5,"bca-sem5-cloud-computing","Cloud Computing","Thomas Erl, Ricardo Puttini & Zaigham Mahmood",899],
    [5,"bca-sem5-data-warehousing","Data Warehousing and Mining","Jiawei Han & Micheline Kamber",899],
    [5,"bca-sem5-php","PHP and MySQL Web Development","Luke Welling & Laura Thomson",699,"PHP"],
    [5,"bca-sem5-core-java","Core Java, Volume I: Fundamentals","Cay S. Horstmann",799,"Core Java"],
    [5,"bca-sem5-database-technology-india","Database Technology in India","V. Rajaraman",499],
    [5,"bca-sem5-data-communication-networking","Data Communications and Networking","Behrouz A. Forouzan",699,"Data Communication and Networking"],
    [5,"bca-sem5-software-engineering","Software Engineering","Ian Sommerville",799],
    [5,"bca-sem5-cyber-security","Cyber Security","William Stallings & Lawrie Brown",749],
    [6,"bca-sem6-java","Java: The Complete Reference","Herbert Schildt",899,"Java Programming","A comprehensive guide to Java syntax, object-oriented programming, libraries, and application development."],
    [6,"bca-sem6-mobile-computing","Mobile Computing","Raj Kamal",749,"Mobile Computing","Study mobile architectures, wireless communication, mobile networks, and application concepts in a practical reference."],
    [6,"bca-sem6-artificial-intelligence","Artificial Intelligence","Stuart Russell & Peter Norvig",999],
    [6,"bca-sem6-android-development","Android Application Development","Reto Meier",799],
    [6,"bca-sem6-data-analytics","Data Analytics","Anil Maheshwari",699],
    [6,"bca-sem6-project-management","IT Project Management","Kathy Schwalbe",749],
    [6,"bca-sem6-advanced-java","Advanced Java Programming","Cay S. Horstmann",899,"Advanced Java"],
    [6,"bca-sem6-plsql","Oracle PL/SQL Programming","Steven Feuerstein & Bill Pribyl",799,"PL/SQL"],
    [6,"bca-sem6-aspnet","ASP.NET Core in Action","Andrew Lock",999,"ASP.NET"],
    [6,"bca-sem6-mis","Management Information Systems: Managing the Digital Firm","Kenneth C. Laudon & Jane P. Laudon",899,"MIS (Management Information System)"],
    [6,"bca-sem6-english","English for Professional Communication","Meenakshi Raman & Sangeeta Sharma",399,"English"]
  ]),
  ...createSemesterBooks("MCA",[
    [1,"mca-sem1-discrete-mathematics","Discrete Mathematics and Its Applications","Kenneth H. Rosen",899,"Discrete Mathematics","Build a foundation in logic, sets, relations, counting, graph theory, and discrete probability. This reference supports the mathematical foundations commonly taught in the first semester of MCA programs."],
    [1,"mca-sem1-programming-c","Programming in ANSI C","E. Balagurusamy",449,"Programming in C","Learn structured programming with clear coverage of expressions, control flow, functions, arrays, pointers, structures, and file handling. Includes a practical foundation for early programming coursework."],
    [1,"mca-sem1-advanced-data-structures","Advanced Data Structures","Peter Brass",849],
    [1,"mca-sem1-advanced-databases","Advanced Database Systems","Carlo Zaniolo, Stefano Ceri & Christos Faloutsos",999],
    [1,"mca-sem1-oop-java","Object-Oriented Programming with Java","Herbert Schildt",799],
    [1,"mca-sem1-computer-architecture","Computer Architecture","John L. Hennessy & David A. Patterson",1099],
    [2,"mca-sem2-data-structures","Data Structures and Algorithm Analysis in C++","Mark Allen Weiss",799,"Data Structures","Study lists, trees, hashing, priority queues, graphs, and algorithm analysis with implementation-focused explanations. A strong companion for data structures and algorithms coursework."],
    [2,"mca-sem2-computer-organization","Computer Organization and Architecture","William Stallings",749,"Computer Organization","Explore processor structure, instruction sets, memory hierarchy, input/output, and parallel processing. This text introduces the hardware concepts behind modern computer systems."],
    [2,"mca-sem2-algorithm-design","Algorithm Design and Analysis","Anany Levitin",899],
    [2,"mca-sem2-statistical-computing","Statistical Computing","Maria L. Rizzo",849],
    [2,"mca-sem2-web-technologies","Web Technologies","Uttam K. Roy",699],
    [2,"mca-sem2-computer-graphics","Computer Graphics","Donald Hearn & M. Pauline Baker",799],
    [3,"mca-sem3-operating-systems","Operating System Concepts","Abraham Silberschatz, Peter B. Galvin & Greg Gagne",1099,"Operating Systems","Understand processes, threads, memory management, concurrency, file systems, and security through a thorough introduction to modern operating systems and their design."],
    [3,"mca-sem3-database-systems","Database System Concepts","Abraham Silberschatz, Henry F. Korth & S. Sudarshan",999,"Database Systems","Build database knowledge across relational models, SQL, transactions, storage, indexing, and distributed data. A comprehensive reference for database systems coursework."],
    [3,"mca-sem3-computer-networks","Computer Networks","Andrew S. Tanenbaum & David J. Wetherall",899],
    [3,"mca-sem3-advanced-java","Advanced Java Programming","Cay S. Horstmann",849],
    [3,"mca-sem3-data-mining","Data Mining","Jiawei Han, Micheline Kamber & Jian Pei",999],
    [3,"mca-sem3-compiler-design","Compiler Design","Alfred V. Aho, Monica S. Lam, Ravi Sethi & Jeffrey D. Ullman",1099],
    [4,"mca-sem4-software-engineering","Software Engineering","Ian Sommerville",899,"Software Engineering","Study software processes, requirements, architecture, testing, maintenance, and agile development. This text connects engineering principles with the design of reliable software systems."],
    [4,"mca-sem4-computer-networks","Computer Networks","Andrew S. Tanenbaum & David J. Wetherall",849,"Computer Networks","Explore network architectures, protocols, wireless systems, and the internet, from foundational models to practical network design and operation."],
    [4,"mca-sem4-artificial-intelligence","Artificial Intelligence","Stuart Russell & Peter Norvig",1199],
    [4,"mca-sem4-distributed-systems","Distributed Systems","Andrew S. Tanenbaum & Maarten Van Steen",999],
    [4,"mca-sem4-web-engineering","Web Engineering","Roger S. Pressman & David Lowe",899],
    [4,"mca-sem4-information-security","Information Security","William Stallings",899],
  ]),
  {id:"gk-general-knowledge-2026",title:"General Knowledge 2026",author:"Manohar Pandey",category:"GENERAL KNOWLEDGE",price:395,description:"Build a broad foundation across India, the world, important institutions, awards, sports, and key facts for competitive exams."},
  {id:"gk-current-affairs-2026",title:"Current Affairs & Events 2026",author:"Pratiyogita Darpan Editorial Team",category:"GENERAL KNOWLEDGE",price:275,description:"A concise yearbook of significant national and international events, public policy, appointments, and developments for exam preparation."},
  {id:"gk-general-science",title:"General Science for Competitive Exams",author:"Lucent Publications",category:"GENERAL KNOWLEDGE",price:325,description:"Review core concepts from physics, chemistry, biology, and everyday science through clear explanations and focused revision."},
  {id:"gk-technology-innovation",title:"Technology & Innovation: A Student's Guide",author:"DK Editors",category:"GENERAL KNOWLEDGE",price:499,description:"Explore the ideas shaping modern life, from communication networks and automation to clean energy and emerging technologies."},
  {id:"gk-computer-awareness",title:"Objective Computer Awareness",author:"Arihant Experts",category:"GENERAL KNOWLEDGE",price:325,description:"Practice computer fundamentals, hardware, software, networking, internet concepts, and digital literacy for competitive examinations."},
  {id:"gk-indian-history",title:"A Brief History of Modern India",author:"Rajiv Ahir",category:"GENERAL KNOWLEDGE",price:399,description:"Trace the major events, movements, and people that shaped modern India in a focused reference for history learners and exam candidates."},
  {id:"gk-geography",title:"Certificate Physical and Human Geography",author:"Goh Cheng Leong",category:"GENERAL KNOWLEDGE",price:450,description:"Understand landforms, climate, natural systems, and human geography through an accessible introduction to the physical world."},
  {id:"gk-general-awareness-2026",title:"General Awareness Manual 2026",author:"Disha Experts",category:"GENERAL KNOWLEDGE",price:299,description:"Strengthen awareness of institutions, culture, environment, economy, science, and the facts commonly covered in general-knowledge tests."}
];
const KEYS={users:"mahadev_users",user:"mahadev_current_user",cart:"mahadev_cart",checkout:"mahadev_checkout_items",orders:"mahadev_orders",legacyImported:"mahadev_mysql_migration_done"};
const COMMERCE_GUJARATI_SUBJECTS={
  accountancy:"નામાનાં મૂળતત્ત્વો (એકાઉન્ટન્સી)",
  "business-studies":"વાણિજ્ય વ્યવસ્થા",
  economics:"અર્થશાસ્ત્ર",
  statistics:"આંકડાશાસ્ત્ર",
  "english-core":"અંગ્રેજી",
  "applied-mathematics":"વ્યવહારિક ગણિત",
  entrepreneurship:"ઉદ્યોગસાહસિકતા",
  "informatics-practices":"માહિતી પ્રથાઓ"
};
const COURSE_COVER_SUBJECTS={
  "mca-sem1-discrete-mathematics":"Discrete Mathematics",
  "mca-sem1-programming-c":"Programming in C",
  "mca-sem2-data-structures":"Data Structures",
  "mca-sem2-computer-organization":"Computer Organization",
  "mca-sem3-operating-systems":"Operating Systems",
  "mca-sem3-database-systems":"Database Systems",
  "mca-sem4-software-engineering":"Software Engineering",
  "mca-sem4-computer-networks":"Computer Networks"
};
BOOKS.forEach((book,index)=>{
  if(book.category==="BCA"||book.category==="MCA"){
    book.subject=book.subject||COURSE_COVER_SUBJECTS[book.id]||book.title;
  }
  book.image=subjectBookCover(book,index);
});
const getStore=(key,fallback)=>{try{const value=JSON.parse(localStorage.getItem(key));return value===null?fallback:value}catch(error){console.error(`Could not read ${key} from localStorage.`,error);return fallback}};
const setStore=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));return true}catch(error){console.error(`Could not save ${key} to localStorage.`,error);showToast("Could not save your changes. Please check your browser storage.");return false}};
const safeTrim=value=>typeof value==="string"?value.trim():"";
const money=value=>new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0}).format(value);
const escapeHTML=value=>String(value).replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
const bookById=id=>BOOKS.find(book=>book.id===id);
let databaseReady=false;
let databaseCategories=[];
const apiUrl=(action,parameters={})=>`api.php?${new URLSearchParams({action,...parameters})}`;
async function apiRequest(action,{method="GET",body,parameters={}}={}){
  const response=await fetch(apiUrl(action,parameters),{
    method,
    credentials:"same-origin",
    headers:{"Accept":"application/json",...(body?{"Content-Type":"application/json"}:{})},
    ...(body?{body:JSON.stringify(body)}:{})
  });
  let result;
  try{result=await response.json()}catch{throw new Error("The bookstore server returned an unreadable response.")}
  if(!response.ok)throw new Error(result?.error||"The bookstore could not complete this request.");
  return result;
}
async function refreshDatabaseCart(){
  const result=await apiRequest("cart");
  const cart=result.items.map(item=>({id:item.id,quantity:Number(item.quantity)}));
  setStore(KEYS.cart,cart);
  return cart;
}
async function refreshDatabaseOrders(){
  const result=await apiRequest("orders");
  setStore(KEYS.orders,result.orders);
  return result.orders;
}
async function initializeDatabase(){
  try{
    const [bookResult,categoryResult]=await Promise.all([apiRequest("books"),apiRequest("categories")]);
    if(!Array.isArray(bookResult.books)||!bookResult.books.length)throw new Error("No books were returned by the database.");
    if(!getStore(KEYS.legacyImported,false)){
      const users=getStore(KEYS.users,[]);
      const cart=getStore(KEYS.cart,[]);
      const orders=getStore(KEYS.orders,[]);
      const currentUser=getStore(KEYS.user,null);
      if(users.length||cart.length||orders.length||currentUser){
        await apiRequest("legacy-import",{
          method:"POST",
          body:{users,currentUser,cart,orders}
        });
      }
      setStore(KEYS.legacyImported,true);
    }
    const [sessionResult,cartResult,orderResult]=await Promise.all([
      apiRequest("session"),apiRequest("cart"),apiRequest("orders")
    ]);
    BOOKS.splice(0,BOOKS.length,...bookResult.books.map(book=>({
      ...book,
      price:Number(book.price),
      semester:book.semester===null||book.semester===""?undefined:Number(book.semester)
    })));
    BOOKS.forEach((book,index)=>{
      if(book.category==="BCA"||book.category==="MCA")book.subject=book.subject||COURSE_COVER_SUBJECTS[book.id]||book.title;
      book.image=subjectBookCover(book,index);
    });
    databaseCategories=Array.isArray(categoryResult.categories)?categoryResult.categories:[];
    try{
      if(sessionResult.user)setStore(KEYS.user,sessionResult.user);
      else localStorage.removeItem(KEYS.user);
      localStorage.removeItem(KEYS.users);
    }catch(error){console.error("Could not clear obsolete local account data.",error)}
    setStore(KEYS.cart,cartResult.items.map(item=>({id:item.id,quantity:Number(item.quantity)})));
    setStore(KEYS.orders,orderResult.orders);
    databaseReady=true;
    renderHeader();
    renderBooks();
    renderCategoryDashboard();
    renderGeneralKnowledgeBooks();
    renderDetails();
    renderCart();
    renderCheckout();
    renderOrders();
    renderPaymentResult();
    renderWishlist();
    renderProfile();
    renderReviews();
    loadAdminDashboard();
  }catch(error){
    console.error("Could not initialize the MySQL-backed bookstore.",error);
    showToast("Database connection unavailable. Start Apache and MySQL in XAMPP and open this site through localhost.");
  }
}
function showToast(message){let toast=document.querySelector(".toast");if(!toast){toast=document.createElement("div");toast.className="toast";toast.setAttribute("role","status");document.body.appendChild(toast)}toast.textContent=message;toast.hidden=false;clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>{toast.hidden=true},2600)}
function brandLogo(){return `<svg class="brand-symbol" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><path d="M32 16C25 16 21 12 21 6c4 4 7 6 11 6s7-2 11-6c0 6-4 10-11 10Z" fill="currentColor"/><path d="M32 5c-4 5-4 9 0 14 4-5 4-9 0-14Z" fill="currentColor"/><path d="M32 17v27M28 29h8M28 34h8" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><path d="M7 41c8-3 17-2 25 3v15c-9-5-17-6-25-3Zm50 0c-8-3-17-2-25 3v15c9-5 17-6 25-3Z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M32 44v15M12 46c5-1 10 0 15 2m25-2c-5-1-10 0-15 2" fill="none" stroke="#142B4A" stroke-width="1.7" stroke-linecap="round"/></svg>`}
function renderHeader(){
  const root=document.getElementById("site-header");
  if(!root)return;
  const user=getStore(KEYS.user,null);
  const page=document.body.dataset.page;
  const nav=[["Home","index.html","home"],["Books","books.html","books"],["Categories","categories.html","categories"],["Wishlist","wishlist.html","wishlist"],["Reviews","reviews.html","reviews"],["FAQ","faq.html","faq"]];
  const cartCount=getStore(KEYS.cart,[]).filter(item=>bookById(item.id)&&Number.isInteger(item.quantity)&&item.quantity>0).reduce((sum,item)=>sum+item.quantity,0);
  root.innerHTML=`<header class="site-header"><div class="header-inner"><a class="brand" href="index.html" aria-label="Mahadev Bookstore home">${brandLogo()}<span><span class="brand-name">MAHADEV BOOKSTORE</span><span class="brand-tag">READ · LEARN · GROW</span></span></a><button class="mobile-menu-button" type="button" aria-label="Toggle navigation" aria-expanded="false">☰</button><nav class="main-nav" aria-label="Main navigation">${nav.map(([label,href,key])=>`<a href="${href}"${page===key?" aria-current=\"page\"":""}>${label}</a>`).join("")}</nav><div class="header-actions">${user?`<a class="account-name" href="profile.html">Hi, ${escapeHTML(user.name.split(" ")[0])}</a><a href="#" data-action="logout">Log out</a>`:`<a href="login.html">Login</a>`}<a href="track-order.html"${page==="track"?' aria-current="page"':""}>Track</a><a href="orders.html"${page==="orders"?' aria-current="page"':""}>Orders</a><a class="cart-link" href="cart.html">Cart <span class="cart-count">${cartCount}</span></a></div></div></header>`;
  const toggle=root.querySelector(".mobile-menu-button");
  toggle.addEventListener("click",()=>{const navEl=root.querySelector(".main-nav");const open=navEl.classList.toggle("is-open");toggle.setAttribute("aria-expanded",String(open));toggle.textContent=open?"×":"☰"});
  root.querySelector('[data-action="logout"]')?.addEventListener("click",async event=>{
    event.preventDefault();
    try{
      await apiRequest("logout",{method:"POST",body:{}});
      localStorage.removeItem(KEYS.user);
      showToast("You’ve been signed out.");
      setTimeout(()=>location.href="index.html",450);
    }catch(error){showToast(error.message)}
  });
}
function renderFooter(){
  const root=document.getElementById("site-footer");
  if(!root)return;
  root.innerHTML=`<footer class="site-footer"><div class="footer-main"><div><a class="brand footer-brand" href="index.html">${brandLogo()}<span><span class="brand-name">MAHADEV BOOKSTORE</span><span class="brand-tag">READ · LEARN · GROW</span></span></a><p class="footer-about">Thoughtfully chosen study guides and essential reads to help every student learn with confidence.</p></div><nav class="footer-links" aria-label="Footer navigation"><a href="books.html">Browse books</a><a href="categories.html">Categories</a><a href="wishlist.html">Wishlist</a><a href="profile.html">My Profile</a><a href="track-order.html">Track Order</a><a href="orders.html">My Orders</a><a href="reviews.html">Reviews & Ratings</a><a href="faq.html">FAQ</a><a href="about.html">About Us</a><a href="contact.html">Contact Us</a><a href="admin.html">Admin Dashboard</a><a href="cart.html">Shopping cart</a></nav></div><div class="footer-bottom"><span>© ${new Date().getFullYear()} MAHADEV BOOKSTORE</span><span>Made for curious minds.</span></div></footer>`;
}
function bookCard(book){const label=book.displayCategory||(book.semester?`${book.category} · Semester ${book.semester}`:book.category);const commerce=book.category==="12 COMMERCE";const course=book.category==="BCA"||book.category==="MCA";const illustratedSubject=book.category==="GENERAL KNOWLEDGE";const coverClass=`${commerce?" commerce-cover":""}${book.dashboardCover||course||illustratedSubject?" subject-cover":""}`;const coverAlt=book.coverAlt||(commerce?`${book.title} subject book cover`:`Cover image for ${book.title}`);return `<article class="book-card${commerce?" book-card-commerce":""}"><a class="book-cover-link" href="book-details.html?id=${encodeURIComponent(book.id)}"><span class="book-badge">${escapeHTML(book.category)}</span><img class="book-cover${coverClass}" src="${escapeHTML(book.image)}" alt="${escapeHTML(coverAlt)}" loading="lazy"></a><div class="book-card-body"><span class="book-category">${escapeHTML(label)}</span><h3><a href="book-details.html?id=${encodeURIComponent(book.id)}">${escapeHTML(book.title)}</a></h3><p class="book-author">by ${escapeHTML(book.author)}</p><div class="book-card-bottom"><span class="price">${money(book.price)}</span><div class="card-actions"><button class="small-add" type="button" data-add="${book.id}">Add to cart</button><button class="small-buy" type="button" data-buy="${book.id}">Buy now</button><button class="wishlist-button" type="button" data-wishlist-add="${book.id}" aria-label="Add ${escapeHTML(book.title)} to wishlist">♡ Wishlist</button></div></div></div></article>`}
async function addToWishlist(id){if(!databaseReady){showToast("Connect to the bookstore database before updating your wishlist.");return}try{await apiRequest("wishlist",{method:"POST",body:{operation:"add",id}});showToast("Book saved to your wishlist.");}catch(error){showToast(error.message)}}
function renderBookCards(container,books){if(!container)return;container.innerHTML=books.length?books.map(bookCard).join(""):`<div class="empty-state" style="grid-column:1/-1"><h2>No books found</h2><p>Try another title or category.</p></div>`;container.querySelectorAll("[data-add]").forEach(button=>button.addEventListener("click",()=>addToCart(button.dataset.add)));container.querySelectorAll("[data-buy]").forEach(button=>button.addEventListener("click",()=>buyNow(button.dataset.buy,1)));container.querySelectorAll("[data-wishlist-add]").forEach(button=>button.addEventListener("click",()=>addToWishlist(button.dataset.wishlistAdd)))}
function renderGeneralKnowledgeBooks(){const root=document.getElementById("general-knowledge-books");if(root)renderBookCards(root,BOOKS.filter(book=>book.category==="GENERAL KNOWLEDGE"))}
function renderCategoryDashboard(){
  const root=document.getElementById("category-content");
  if(!root)return;
  const params=new URLSearchParams(location.search);
  const category=params.get("category");
  const categories={"12 COMMERCE":"Class 12 Commerce",BCA:"Bachelor of Computer Applications",MCA:"Master of Computer Applications"};
  if(!Object.prototype.hasOwnProperty.call(categories,category))return;
  const pageHero=document.querySelector("main > .page-hero");
  if(pageHero)pageHero.hidden=true;
  root.classList.add("dashboard-active");
  const back='<a class="dashboard-back" href="categories.html">← Back to Categories</a>';
  const optionCard=(title,description,href,icon,index)=>`<a class="dashboard-option" href="${escapeHTML(href)}"><span class="dashboard-option-icon">${escapeHTML(icon)}</span><span class="dashboard-option-copy"><strong>${escapeHTML(title)}</strong><span>${escapeHTML(description)}</span></span><span class="dashboard-option-number">${String(index).padStart(2,"0")}</span></a>`;
  const showOptions=(heading,description,options)=>{
    root.innerHTML=`${back}<div class="dashboard-heading"><span class="eyebrow">${escapeHTML(categories[category])}</span><h2>${escapeHTML(heading)}</h2><p>${escapeHTML(description)}</p></div><div class="dashboard-options">${options.map(option=>optionCard(option.title,option.description,option.href,option.icon,option.index)).join("")}</div>`;
  };
  if(category==="12 COMMERCE"){
    const medium=params.get("medium");
    const media=["English Medium","Gujarati Medium"];
    if(!media.includes(medium)){
      showOptions("Choose your medium","Select the medium you study in to browse the matching Class 12 Commerce books.",media.map((title,index)=>({title,description:`Browse subject books for ${title.toLowerCase()}.`,href:`categories.html?${new URLSearchParams({category,medium:title})}`,icon:index===0?"EN":"ગુ",index:index+1})));
      return;
    }
  }else{
    const semesterValue=params.get("semester");
    const allowedSemesters=category==="MCA"?4:6;
    const semester=/^[1-9]\d*$/.test(semesterValue||"")&&Number(semesterValue)<=allowedSemesters?Number(semesterValue):0;
    if(!semester){
      showOptions("Choose your semester",`Browse ${category} books organized by semester.`,Array.from({length:allowedSemesters},(_,index)=>{const number=index+1;return{title:`Semester ${number}`,description:`Explore ${category} subject books for semester ${number}.`,href:`categories.html?${new URLSearchParams({category,semester:String(number)})}`,icon:"S"+number,index:number}}));
      return;
    }
  }
  const medium=params.get("medium");
  const semester=Number(params.get("semester"));
  const books=BOOKS.filter(book=>book.category===category&&(category==="12 COMMERCE"||book.semester===semester));
  const gujaratiMedium=category==="12 COMMERCE"&&medium==="Gujarati Medium";
  const displayBooks=books.map((book,index)=>{
    const coverSubject=gujaratiMedium?COMMERCE_GUJARATI_SUBJECTS[book.id]:book.subject||COURSE_COVER_SUBJECTS[book.id]||book.title;
    const edition=category==="12 COMMERCE"
      ?(gujaratiMedium?`ગુજરાતી માધ્યમ · ${coverSubject}`:medium)
      :`${category} · Semester ${semester}`;
    const bookIndex=BOOKS.findIndex(item=>item.id===book.id);
    return {...book,image:subjectBookCover(book,bookIndex,edition),coverAlt:gujaratiMedium?`ગુજરાતી માધ્યમ પાઠ્યપુસ્તક: ${coverSubject}`:undefined,displayCategory:category==="12 COMMERCE"?`${category} · ${medium}`:`${category} · Semester ${semester}`,dashboardCover:true};
  });
  const selection=category==="12 COMMERCE"?medium:`Semester ${semester}`;
  document.title=`${selection} Books | MAHADEV BOOKSTORE`;
  root.innerHTML=`${back}<div class="dashboard-heading"><span class="eyebrow">${escapeHTML(categories[category])}</span><h2>${escapeHTML(selection)} books</h2><p>Subject-wise books with covers, authors, prices, and quick add-to-cart.</p></div><p class="result-count">${books.length} ${books.length===1?"book":"books"} to explore</p><div class="book-grid" id="dashboard-books"></div>`;
  renderBookCards(root.querySelector("#dashboard-books"),displayBooks);
}
async function addToCart(id,quantity=1){
  const book=bookById(id);
  if(!book||!Number.isInteger(quantity)||quantity<1)return;
  if(!databaseReady){showToast("Connect to the bookstore database before adding items.");return}
  try{
    await apiRequest("cart",{method:"POST",body:{operation:"add",id,quantity}});
    await refreshDatabaseCart();
    renderCart();
    renderHeader();
    showToast(`${quantity} × ${book.title} added to your cart.`);
  }catch(error){showToast(error.message)}
}
function buyNow(id,quantity){
  const book=bookById(id);
  if(!book||!Number.isInteger(quantity)||quantity<1)return;
  if(!databaseReady){showToast("Connect to the bookstore database before checking out.");return}
  if(setStore(KEYS.checkout,[{id,quantity}]))location.href="checkout.html?buyNow=1";
}
function renderBooks(){
  const featured=document.getElementById("featured-books");
  if(featured)renderBookCards(featured,BOOKS.slice(0,4));
  const grid=document.getElementById("all-books");
  if(!grid)return;
  const search=document.getElementById("book-search");
  const filter=document.getElementById("category-filter");
  const semesterFilter=document.getElementById("semester-filter");
  const semesterCategories=["BCA","MCA"];
  if(databaseCategories.length){
    const selected=filter.value;
    filter.innerHTML=`<option value="">All categories</option>${databaseCategories.map(category=>{
      const name=typeof category==="string"?category:category.name||category.category;
      return `<option value="${escapeHTML(name)}">${escapeHTML(name)}</option>`;
    }).join("")}`;
    if(databaseCategories.some(category=>(typeof category==="string"?category:category.name||category.category)===selected))filter.value=selected;
  }
  const params=new URLSearchParams(location.search);
  if(params.has("category")&&filter)filter.value=BOOKS.some(book=>book.category===params.get("category"))?params.get("category"):"";
  const update=()=>{
    const term=safeTrim(search.value).toLowerCase();
    const category=filter.value;
    const hasSemesters=semesterCategories.includes(category);
    semesterFilter.closest("label").hidden=!hasSemesters;
    const semesterOptions=category==="MCA"?[1,2,3,4]:category==="BCA"?[1,2,3,4,5,6]:[];
    if(hasSemesters){
      const selectedSemester=semesterFilter.value;
      semesterFilter.innerHTML=`<option value="">All semesters</option>${semesterOptions.map(number=>`<option value="${number}">Semester ${number}</option>`).join("")}`;
      if(semesterOptions.includes(Number(selectedSemester)))semesterFilter.value=selectedSemester;
      else semesterFilter.value="";
    }
    if(!hasSemesters)semesterFilter.value="";
    const semester=hasSemesters?semesterFilter.value:"";
    const matches=BOOKS.filter(book=>(!category||book.category===category)&&(!semester||book.semester===Number(semester))&&(!term||`${book.title} ${book.author} ${book.category} ${book.description}`.toLowerCase().includes(term)));
    document.getElementById("result-count").textContent=`${matches.length} ${matches.length===1?"book":"books"} to explore`;
    renderBookCards(grid,matches);
  };
  if(!search.dataset.handlersBound){
    search.addEventListener("input",update);
    filter.addEventListener("change",update);
    semesterFilter.addEventListener("change",update);
    search.dataset.handlersBound="true";
  }
  update();
}
function renderDetails(){const root=document.getElementById("book-detail");if(!root)return;const book=bookById(new URLSearchParams(location.search).get("id"))||BOOKS[0];document.title=`${book.title} | MAHADEV BOOKSTORE`;const categoryLabel=book.semester?`${book.category} · Semester ${book.semester}`:book.category;const commerce=book.category==="12 COMMERCE";const illustratedSubject=book.category==="GENERAL KNOWLEDGE";root.innerHTML=`<div class="detail-layout"><div class="detail-cover-wrap"><img class="detail-cover${commerce?" commerce-cover":illustratedSubject?" subject-cover":""}" src="${escapeHTML(book.image)}" alt="${commerce?`${escapeHTML(book.title)} subject book cover`:`Cover image for ${escapeHTML(book.title)}`}"></div><div class="detail-info"><span class="eyebrow">${escapeHTML(categoryLabel)}</span><h1>${escapeHTML(book.title)}</h1><p class="book-author">by ${escapeHTML(book.author)}</p><p class="detail-description">${escapeHTML(book.description)}</p><p class="detail-price">${money(book.price)}</p><label class="quantity-field">Quantity<input id="detail-quantity" type="number" min="1" step="1" value="1" inputmode="numeric"></label><div class="detail-actions"><button class="button button-dark" type="button" data-add="${book.id}">Add to cart</button><button class="button button-outline" type="button" data-buy="${book.id}">Buy now</button><button class="wishlist-button" type="button" data-detail-wishlist="${book.id}">♡ Add to wishlist</button><a class="text-link" href="${illustratedSubject?"general-knowledge.html":"books.html"}">← Back to ${illustratedSubject?"General Knowledge":"books"}</a></div><p class="stock-note">A thoughtful pick for your study shelf.</p></div></div>`;const quantity=()=>Number(root.querySelector("#detail-quantity").value);root.querySelector("[data-add]").addEventListener("click",()=>{const count=quantity();if(Number.isInteger(count)&&count>0)addToCart(book.id,count);else root.querySelector("#detail-quantity").reportValidity()});root.querySelector("[data-buy]").addEventListener("click",()=>{const count=quantity();if(Number.isInteger(count)&&count>0)buyNow(book.id,count);else root.querySelector("#detail-quantity").reportValidity()});root.querySelector("[data-detail-wishlist]")?.addEventListener("click",()=>addToWishlist(book.id))}
function cartTotals(cart){return cart.reduce((total,item)=>{const book=bookById(item.id);return total+(book?book.price*item.quantity:0)},0)}
function renderCart(){
  const root=document.getElementById("cart-content");
  if(!root)return;
  const cart=getStore(KEYS.cart,[]).filter(item=>bookById(item.id)&&Number.isInteger(item.quantity)&&item.quantity>0);
  if(!cart.length){
    root.innerHTML=`<div class="empty-cart"><h2>Your cart is ready for a good book.</h2><p>Browse our student picks and add something useful to your shelf.</p><a class="button button-dark" href="books.html">Explore books</a></div>`;
    return;
  }
  const total=cartTotals(cart);
  root.innerHTML=`<div class="cart-layout"><div class="cart-list">${cart.map(item=>{
    const book=bookById(item.id);
    return `<article class="cart-row"><img src="${escapeHTML(book.image)}" alt=""><div><h3><a href="book-details.html?id=${encodeURIComponent(book.id)}">${escapeHTML(book.title)}</a></h3><p>${escapeHTML(book.author)}</p><p>${money(book.price)} each</p></div><div class="quantity-control" aria-label="Quantity for ${escapeHTML(book.title)}"><button type="button" data-quantity="${book.id}" data-change="-1" aria-label="Decrease quantity">−</button><span>${item.quantity}</span><button type="button" data-quantity="${book.id}" data-change="1" aria-label="Increase quantity">+</button></div><strong class="item-subtotal">${money(book.price*item.quantity)}</strong><button class="remove-item" type="button" data-remove="${book.id}">Remove</button></article>`;
  }).join("")}</div><aside class="cart-summary"><h2>Order summary</h2><div class="summary-line"><span>Subtotal</span><strong>${money(total)}</strong></div><div class="summary-line"><span>Delivery</span><span>Calculated at checkout</span></div><div class="summary-line total"><span>Total</span><span>${money(total)}</span></div><a class="button button-dark" href="checkout.html">Continue to checkout</a><small>Delivery details are collected at checkout.</small></aside></div>`;
  root.querySelectorAll("[data-quantity]").forEach(button=>button.addEventListener("click",async()=>{
    const item=cart.find(entry=>entry.id===button.dataset.quantity);
    if(!item||!databaseReady)return;
    const quantity=item.quantity+Number(button.dataset.change);
    try{
      await apiRequest("cart",{method:"POST",body:{operation:quantity<1?"remove":"update",id:item.id,quantity}});
      await refreshDatabaseCart();
      renderCart();
      renderHeader();
    }catch(error){showToast(error.message)}
  }));
  root.querySelectorAll("[data-remove]").forEach(button=>button.addEventListener("click",async()=>{
    if(!databaseReady)return;
    try{
      await apiRequest("cart",{method:"POST",body:{operation:"remove",id:button.dataset.remove}});
      await refreshDatabaseCart();
      renderCart();
      renderHeader();
    }catch(error){showToast(error.message)}
  }));
}
const TRACKING_STAGES=[
  {afterHours:0,label:"Order confirmed",location:"Order received by MAHADEV BOOKSTORE"},
  {afterHours:4,label:"Packed",location:"Parcel packed at the dispatch center"},
  {afterHours:10,label:"Dispatched",location:"Parcel handed to the delivery network"},
  {afterHours:24,label:"In transit",location:"Parcel moving through a regional transit hub"},
  {afterHours:48,label:"Out for delivery",location:"Local delivery area"},
  {afterHours:72,label:"Delivered",location:"Delivered to the delivery address"}
];
function getTrackingSnapshot(order,now=Date.now()){
  const parsedDate=Date.parse(order.date||order.orderDate);
  const placedAt=Number.isFinite(parsedDate)?parsedDate:now;
  const elapsedHours=Math.max(0,(now-placedAt)/3600000);
  const tracking=order.deliveryTracking;
  let stageIndex=0;
  TRACKING_STAGES.forEach((stage,index)=>{if(elapsedHours>=stage.afterHours)stageIndex=index});
  if(tracking&&Number.isInteger(Number(tracking.stageIndex))&&Number(tracking.stageIndex)>=0&&Number(tracking.stageIndex)<TRACKING_STAGES.length){
    stageIndex=Number(tracking.stageIndex);
  }
  const city=safeTrim(order.delivery?.city);
  const stage=TRACKING_STAGES[stageIndex];
  const location=safeTrim(tracking?.currentLocation)||(stageIndex>=3&&city?`${stage.location} — ${city}`:stage.location);
  const trackedEta=Date.parse(tracking?.estimatedDeliveryAt||"");
  return {stageIndex,stage,location,eta:new Date(Number.isFinite(trackedEta)?trackedEta:placedAt+72*3600000)};
}
function formatTrackingTime(date){return new Intl.DateTimeFormat("en-IN",{weekday:"short",day:"numeric",month:"short",hour:"numeric",minute:"2-digit"}).format(date)}
function trackingStepsMarkup(stageIndex){return `<ol class="tracking-steps">${TRACKING_STAGES.map((stage,index)=>`<li class="${index<stageIndex?"is-complete":index===stageIndex?"is-current":""}"${index===stageIndex?' aria-current="step"':""}><span class="tracking-step-dot"></span><span>${stage.label}</span></li>`).join("")}</ol>`}
function renderTracking(order){const snapshot=getTrackingSnapshot(order);const city=safeTrim(order.delivery?.city)||"India";const mapSearch=encodeURIComponent(city);const mapUrl=`https://www.google.com/maps/search/?api=1&query=${mapSearch}`;const mapEmbed=`https://maps.google.com/maps?q=${mapSearch}&output=embed`;const eta=snapshot.stageIndex===TRACKING_STAGES.length-1?"Delivered (simulated)":`Expected ${formatTrackingTime(snapshot.eta)}`;const progress=Math.round(snapshot.stageIndex/(TRACKING_STAGES.length-1)*100);return `<section class="tracking-panel" data-order-id="${escapeHTML(order.id)}" aria-label="Parcel tracking"><div class="tracking-heading"><div><span class="eyebrow">PARCEL TRACKING · DEMO</span><h3>Delivery progress</h3></div><span class="tracking-status">${snapshot.stage.label}</span></div><div class="tracking-summary"><div><span>SIMULATED CHECKPOINT</span><strong class="tracking-location">${escapeHTML(snapshot.location)}</strong></div><div><span>ESTIMATED ARRIVAL</span><strong class="tracking-eta">${eta}</strong></div></div><div class="tracking-progress" role="progressbar" aria-label="Delivery progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${progress}"><span style="width:${progress}%"></span></div><div class="tracking-steps-wrap" data-tracking-steps>${trackingStepsMarkup(snapshot.stageIndex)}</div><div class="tracking-map"><iframe src="${mapEmbed}" title="Google Maps delivery area for ${escapeHTML(city)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe><div class="tracking-map-caption"><span>Approximate delivery area: ${escapeHTML(city)}</span><a href="${escapeHTML(mapUrl)}" target="_blank" rel="noopener noreferrer">Open in Google Maps ↗</a></div></div><p class="tracking-note">Demo tracking updates while this page is open. The map shows the delivery city, not live courier GPS; real-time tracking requires a carrier integration.</p></section>`}
function loadRazorpayCheckout(){
  if(window.Razorpay)return Promise.resolve();
  return new Promise((resolve,reject)=>{
    const script=document.createElement("script");
    script.src="https://checkout.razorpay.com/v1/checkout.js";
    script.onload=()=>resolve();
    script.onerror=()=>reject(new Error("Razorpay Checkout could not be loaded. Check your connection and try again."));
    document.head.appendChild(script);
  });
}
async function readPaymentApiResponse(response){
  let result;
  try{result=await response.json()}catch{throw new Error("The payment server returned an unreadable response.")}
  if(!response.ok){const error=new Error(result?.error||"The payment request could not be completed.");error.status=response.status;throw error}
  return result;
}
function showPaymentFailure(details){
  try{sessionStorage.setItem("mahadev_razorpay_failure",JSON.stringify(details))}
  catch(error){console.error("Could not save Razorpay failure details for this page.",error)}
  location.href="payment-failed.html";
}
function paymentConnectionError(error){
  if(error instanceof TypeError&&/fetch/i.test(error.message)){
    return "Could not reach the bookstore server. Start Apache and MySQL in XAMPP and open this site through localhost.";
  }
  return error instanceof Error?error.message:"Razorpay could not start. Please try again.";
}
async function completeRazorpayOrder(receiptToken,{user,quickOrder,expectedAmount,expectedPaymentId,expectedRazorpayOrderId}){
  if(!/^[a-f0-9]{64}$/.test(receiptToken||""))throw new Error("The server did not return a verified receipt.");
  const receiptResult=await apiRequest("receipt",{parameters:{token:receiptToken}});
  const receipt=receiptResult.receipt||receiptResult;
  if(receipt.status!=="captured"||receipt.amount!==expectedAmount||
    (expectedPaymentId&&receipt.paymentId!==expectedPaymentId)||
    (expectedRazorpayOrderId&&receipt.razorpayOrderId!==expectedRazorpayOrderId)){
    throw new Error("The payment receipt could not be verified against this checkout.");
  }
  await refreshDatabaseOrders();
  if(quickOrder)localStorage.removeItem(KEYS.checkout);
  else await refreshDatabaseCart();
  const sessionResult=await apiRequest("session");
  if(sessionResult.user)setStore(KEYS.user,sessionResult.user);
  else if(user&&receipt.customer.accountEmail===user.email)setStore(KEYS.user,{...user,name:receipt.customer.name});
  renderHeader();
  renderCart();
  try{sessionStorage.setItem("mahadev_razorpay_success",JSON.stringify({orderSaved:true}))}
  catch(error){console.error("Could not save the local order-history result.",error)}
  location.href=`payment-success.html?receipt=${receiptToken}`;
}
async function beginRazorpayPayment({data,items,total,user,quickOrder,preferredUpiApp}){
  const customerEmail=safeTrim(data.email).toLowerCase();
  const createResponse=await fetch(apiUrl("razorpay-create"),{
    method:"POST",
    headers:{"Content-Type":"application/json"},
    body:JSON.stringify({
      items:items.map(item=>({id:item.id,quantity:item.quantity,title:bookById(item.id).title,author:bookById(item.id).author})),
      customer:{
        name:data.name,
        email:customerEmail,
        accountEmail:user?.email||customerEmail,
        phone:data.phone,
        address:data.address,
        city:data.city
      }
    })
  });
  const gatewayOrder=await readPaymentApiResponse(createResponse);
  if(gatewayOrder.amount!==total*100||gatewayOrder.currency!=="INR"||!/^order_[A-Za-z0-9]+$/.test(gatewayOrder.orderId)||!/^rzp_(test|live)_[A-Za-z0-9]+$/.test(gatewayOrder.keyId)){
    throw new Error("The payment server returned an invalid Razorpay order.");
  }
  await loadRazorpayCheckout();
  let handled=false;
  const finishAsFailure=details=>{
    if(handled)return;
    handled=true;
    showPaymentFailure({
      receiptRef:gatewayOrder.receiptRef,
      orderId:gatewayOrder.orderId,
      amount:gatewayOrder.amount,
      occurredAt:new Date().toISOString(),
      mode:gatewayOrder.mode,
      ...details
    });
  };
  const options={
    key:gatewayOrder.keyId,
    amount:gatewayOrder.amount,
    currency:gatewayOrder.currency,
    name:"MAHADEV BOOKSTORE",
    description:preferredUpiApp?`Book order via ${preferredUpiApp}`:"Book order",
    order_id:gatewayOrder.orderId,
    prefill:{name:data.name,email:customerEmail,contact:data.phone},
    ...(preferredUpiApp?{method:{upi:true}}:{}),
    theme:{color:"#142B4A"},
    handler:async response=>{
      if(handled)return;
      handled=true;
      try{
        const verifyResponse=await fetch(apiUrl("razorpay-verify"),{
          method:"POST",
          headers:{"Content-Type":"application/json"},
          body:JSON.stringify(response)
        });
        const verified=await readPaymentApiResponse(verifyResponse);
        await completeRazorpayOrder(verified.receiptToken,{
          user,quickOrder,expectedAmount:total*100,
          expectedPaymentId:response.razorpay_payment_id,
          expectedRazorpayOrderId:response.razorpay_order_id
        });
      }catch(error){
        console.error("Razorpay payment verification failed.",error);
        showPaymentFailure({
          status:"verification",
          receiptRef:gatewayOrder.receiptRef,
          orderId:gatewayOrder.orderId,
          amount:gatewayOrder.amount,
          occurredAt:new Date().toISOString(),
          mode:gatewayOrder.mode,
          message:"Razorpay returned a payment response, but the server could not verify it. Check your bank and contact the bookstore before retrying.",
          paymentId:response.razorpay_payment_id||"",
          code:"PAYMENT_VERIFICATION_PENDING"
        });
      }
    },
    modal:{
      ondismiss:()=>finishAsFailure({
        status:"cancelled",
        message:"Checkout was closed before Razorpay confirmed a payment.",
        code:"CHECKOUT_CLOSED"
      })
    }
  };
  const checkout=new window.Razorpay(options);
  checkout.on("payment.failed",response=>{
    const failure=response.error||{};
    finishAsFailure({
      status:"failed",
      message:failure.description||"Razorpay reported that this payment attempt failed.",
      code:failure.code||"PAYMENT_FAILED",
      paymentId:failure.metadata?.payment_id||""
    });
  });
  checkout.open();
}
function renderPaymentResult(){
  const page=document.body.dataset.page;
  const root=document.getElementById("payment-result-content");
  if(!root||!["payment-success","payment-failed"].includes(page))return;
  if(page==="payment-failed"){
    let result=null;
    try{result=JSON.parse(sessionStorage.getItem("mahadev_razorpay_failure")||"null")}
    catch(error){console.error("Could not read the payment attempt details.",error)}
    const verification=result?.status==="verification";
    const cancelled=result?.status==="cancelled";
    const title=verification?"Payment needs verification":cancelled?"Checkout closed":"Payment failed";
    const message=result?.message||"No successful payment has been confirmed. You can try again from checkout.";
    const attemptedAt=Date.parse(result?.occurredAt);
    const attemptedAtLabel=Number.isFinite(attemptedAt)?new Date(attemptedAt).toLocaleString("en-IN",{dateStyle:"medium",timeStyle:"short"}):"Not available";
    const paymentMode=result?.mode==="live"?"RAZORPAY LIVE":"RAZORPAY TEST MODE";
    root.innerHTML=`<section class="payment-result-card"><span class="eyebrow">${paymentMode}</span><h2>${title}</h2><p>${escapeHTML(message)}</p><p class="payment-result-warning">This is an unverified payment-attempt record, not a payment receipt. If your bank shows a debit, check with your bank and the bookstore before retrying.</p><h3>Payment attempt details</h3><dl><div><dt>Payment method</dt><dd>Razorpay</dd></div><div><dt>Order reference</dt><dd>${escapeHTML(result?.receiptRef||"Not available")}</dd></div><div><dt>Razorpay order ID</dt><dd>${escapeHTML(result?.orderId||"Not available")}</dd></div><div><dt>Payment attempt ID</dt><dd>${escapeHTML(result?.paymentId||"Not available")}</dd></div><div><dt>Attempt status</dt><dd>${verification?"Verification pending":cancelled?"Checkout cancelled":"Failed or incomplete"}</dd></div><div><dt>Attempted amount</dt><dd>${Number.isSafeInteger(result?.amount)?money(result.amount/100):"Not available"}</dd></div><div><dt>Attempt date</dt><dd>${escapeHTML(attemptedAtLabel)}</dd></div><div><dt>Reference code</dt><dd>${escapeHTML(result?.code||"Not available")}</dd></div></dl><div class="payment-result-actions"><a class="button button-dark" href="checkout.html">Return to checkout</a><a class="text-link" href="orders.html">My Orders</a></div></section>`;
    return;
  }
  const receiptToken=new URLSearchParams(location.search).get("receipt")||"";
  if(!/^[a-f0-9]{64}$/.test(receiptToken)){
    root.innerHTML=`<section class="payment-result-card"><h2>Verified receipt not found</h2><p>Open the receipt link returned after Razorpay verified your payment.</p><a class="button button-dark" href="orders.html">My Orders</a></section>`;
    return;
  }
  root.innerHTML=`<section class="payment-result-card" aria-live="polite"><span class="eyebrow">RAZORPAY PAYMENT</span><h2>Checking payment confirmation…</h2><p>The server is verifying your receipt.</p></section>`;
  apiRequest("receipt",{parameters:{token:receiptToken}}).then(result=>result.receipt||result).then(receipt=>{
    if(receipt.status!=="captured")throw new Error("This receipt does not have a captured payment.");
    let localResult=null;
    try{localResult=JSON.parse(sessionStorage.getItem("mahadev_razorpay_success")||"null")}
    catch(error){console.error("Could not read local payment-save status.",error)}
    const itemLines=receipt.items.map(item=>{
      const book=bookById(item.id);
      return `<li>${escapeHTML(book?.title||item.id)} × ${item.quantity}<strong>${money(item.unitPrice*item.quantity)}</strong></li>`;
    }).join("");
    const paidAt=new Date(receipt.paidAt).toLocaleString("en-IN",{dateStyle:"medium",timeStyle:"short"});
    const paymentMode=receipt.paymentMode==="live"?"RAZORPAY LIVE":"RAZORPAY TEST MODE";
    root.innerHTML=`<section class="payment-result-card"><span class="eyebrow">${paymentMode} · PAYMENT VERIFIED</span><h2>Payment Successful</h2><p>Your payment was captured and verified by the server.</p>${localResult?.orderSaved===false?'<p class="payment-result-warning">Your payment is verified, but this browser could not save the order to My Orders. Keep this receipt for reference.</p>':""}${receipt.emailNotificationSent===false?'<p class="payment-result-warning">Your payment is verified, but the confirmation email could not be sent. Please contact the bookstore if you need help.</p>':""}<dl><div><dt>Receipt reference</dt><dd>${escapeHTML(receipt.receiptRef)}</dd></div><div><dt>Razorpay payment ID</dt><dd>${escapeHTML(receipt.paymentId)}</dd></div><div><dt>Razorpay order ID</dt><dd>${escapeHTML(receipt.razorpayOrderId)}</dd></div><div><dt>Payment method</dt><dd>${escapeHTML(receipt.paymentMethod)}</dd></div><div><dt>Amount paid</dt><dd>${money(receipt.amount/100)}</dd></div><div><dt>Payment status</dt><dd>Captured and verified</dd></div><div><dt>Paid on</dt><dd>${escapeHTML(paidAt)}</dd></div></dl><h3>Receipt items</h3><ul class="payment-receipt-items">${itemLines}</ul><div class="payment-result-actions"><a class="button button-dark" href="orders.html">My Orders</a><a class="text-link" href="books.html">Continue browsing</a></div></section>`;
  }).catch(error=>{
    console.error("Could not load the verified Razorpay receipt.",error);
    root.innerHTML=`<section class="payment-result-card"><span class="eyebrow">RAZORPAY PAYMENT</span><h2>Receipt temporarily unavailable</h2><p>The server could not load the verified receipt. Check My Orders or reopen this page while the payment server is running.</p><a class="button button-dark" href="orders.html">My Orders</a></section>`;
  });
}
function renderCheckout(){
  const root=document.getElementById("checkout-content");
  if(!root)return;
  const quickOrder=new URLSearchParams(location.search).get("buyNow")==="1";
  const source=quickOrder?getStore(KEYS.checkout,[]):getStore(KEYS.cart,[]);
  const items=source.filter(item=>bookById(item.id)&&Number.isInteger(item.quantity)&&item.quantity>0);
  if(!items.length){root.innerHTML=`<div class="empty-cart"><h2>Your cart is empty.</h2><p>Add a book before heading to checkout.</p><a class="button button-dark" href="books.html">Browse books</a></div>`;return}
  const user=getStore(KEYS.user,null);
  const total=cartTotals(items);
  root.innerHTML=`<div class="checkout-layout">
    <form class="form-card" id="checkout-form">
      <h2>Delivery details</h2>
      <label>Full name<input name="name" autocomplete="name" value="${escapeHTML(user?.name||"")}" required></label>
      <label>Email address<input name="email" type="email" autocomplete="email" value="${escapeHTML(user?.email||"")}" required></label>
      <label>Mobile number<input name="phone" type="tel" autocomplete="tel" required></label>
      <label>Delivery address<textarea name="address" autocomplete="street-address" rows="3" required></textarea></label>
      <label>City<input name="city" autocomplete="address-level2" required></label>
      <fieldset class="payment-methods">
        <legend>Payment method</legend>
        <label class="payment-option"><input type="radio" name="paymentMethod" value="cod" checked><span><strong>Cash on Delivery (COD)</strong><small>Pay when your parcel arrives.</small></span></label>
        <label class="payment-option"><input type="radio" name="paymentMethod" value="googlepay"><span><strong>Google Pay</strong><small>Continue to Razorpay's verified UPI checkout.</small></span></label>
        <label class="payment-option"><input type="radio" name="paymentMethod" value="phonepe"><span><strong>PhonePe</strong><small>Continue to Razorpay's verified UPI checkout.</small></span></label>
        <label class="payment-option"><input type="radio" name="paymentMethod" value="demo"><span><strong>Demo Payment (Testing only)</strong><small>Simulates a payment result; no money is collected.</small></span></label>
        <label class="payment-option"><input type="radio" name="paymentMethod" value="razorpay"><span><strong>Razorpay Checkout</strong><small>Secure Checkout for UPI and debit or credit cards.</small></span></label>
        <div class="payment-demo-panel" id="payment-demo-panel" hidden>
          <p class="demo-payment-help" id="demo-payment-note" hidden>TEST ONLY — submitting simulates a successful payment. No payment is sent, received, or verified.</p>
          <label class="demo-amount-label" id="demo-amount-label" for="payment-demo-amount" hidden><span id="payment-amount-caption">Amount to simulate (₹)</span><input id="payment-demo-amount" type="number" min="0.01" step="0.01" value="${total}"></label>
        </div>
        <p class="payment-demo-note">Google Pay and PhonePe payments are confirmed by Razorpay before the order is saved. Demo Payment remains a local simulation.</p>
      </fieldset>
      <p class="form-message" id="checkout-message" aria-live="polite"></p>
      <button class="button button-dark button-full" id="checkout-submit" type="submit">Place order · ${money(total)}</button>
      <small>Orders and payment choices are saved in the bookstore database.</small>
    </form>
    <aside class="order-summary"><h2>Your order</h2>${items.map(item=>{const book=bookById(item.id);return `<div class="summary-line"><span>${escapeHTML(book.title)} × ${item.quantity}</span><strong>${money(book.price*item.quantity)}</strong></div>`}).join("")}<div class="summary-line total"><span>Total</span><span>${money(total)}</span></div></aside>
  </div>`;
  const form=root.querySelector("#checkout-form");
  const paymentPanel=form.querySelector("#payment-demo-panel");
  const demoNote=form.querySelector("#demo-payment-note");
  const demoAmountLabel=form.querySelector("#demo-amount-label");
  const amountCaption=form.querySelector("#payment-amount-caption");
  const submitButton=form.querySelector("#checkout-submit");
  const updatePaymentPanel=()=>{
    const method=form.querySelector('input[name="paymentMethod"]:checked').value;
    const upiMethod=method==="googlepay"||method==="phonepe";
    paymentPanel.hidden=method!=="demo";
    demoNote.hidden=method!=="demo";
    demoAmountLabel.hidden=method!=="demo";
    form.querySelector("#payment-demo-amount").disabled=method!=="demo";
    amountCaption.textContent="Amount to simulate (₹)";
    submitButton.textContent=method==="demo"?`Simulate Demo Payment · ${money(total)}`:upiMethod?`Continue to ${method==="googlepay"?"Google Pay":"PhonePe"} · ${money(total)}`:method==="razorpay"?`Continue to Razorpay · ${money(total)}`:`Place order · ${money(total)}`;
  };
  form.querySelectorAll('input[name="paymentMethod"]').forEach(input=>input.addEventListener("change",updatePaymentPanel));
  updatePaymentPanel();
  form.addEventListener("submit",async event=>{
    event.preventDefault();
    if(!form.reportValidity())return;
    const data=Object.fromEntries(new FormData(form).entries());
    const method=data.paymentMethod;
    const message=form.querySelector("#checkout-message");
    message.textContent="";
    if(method==="razorpay"||method==="googlepay"||method==="phonepe"){
      submitButton.disabled=true;
      submitButton.textContent="Connecting to Razorpay…";
      const preferredUpiApp=method==="googlepay"?"Google Pay":method==="phonepe"?"PhonePe":undefined;
      try{await beginRazorpayPayment({data,items,total,user,quickOrder,preferredUpiApp})}
      catch(error){
        message.textContent=paymentConnectionError(error);
        submitButton.disabled=false;
        updatePaymentPanel();
      }
      return;
    }
    const paymentAmount=Number(form.querySelector("#payment-demo-amount").value);
    if(method==="demo"&&paymentAmount!==total){
      message.textContent=`For this demo, enter the full order total (${money(total)}). No actual payment is collected.`;
      return;
    }
    submitButton.disabled=true;
    submitButton.textContent="Saving your order…";
    try{
      const result=await apiRequest("orders",{
        method:"POST",
        body:{
          operation:"place",
          items:items.map(item=>({id:item.id,quantity:item.quantity})),
          customer:{
            name:safeTrim(data.name),
            email:safeTrim(data.email).toLowerCase(),
            phone:safeTrim(data.phone),
            address:safeTrim(data.address),
            city:safeTrim(data.city)
          },
          paymentMethod:method,
          quickOrder
        }
      });
      const order=result.order||result;
      await refreshDatabaseOrders();
      if(quickOrder)localStorage.removeItem(KEYS.checkout);
      else await refreshDatabaseCart();
      renderHeader();
      renderCart();
      location.href=`orders.html?placed=${encodeURIComponent(order.id)}${result.emailSent===false?"&email=failed":""}`;
    }catch(error){
      console.error("Could not save the order to MySQL.",error);
      message.textContent=error.message;
      submitButton.disabled=false;
      updatePaymentPanel();
    }
  });
}
function updateTrackingPanels(){
  const orders=getStore(KEYS.orders,[]);
  document.querySelectorAll(".tracking-panel[data-order-id]").forEach(panel=>{
    const order=orders.find(item=>item.id===panel.dataset.orderId);
    if(!order)return;
    const snapshot=getTrackingSnapshot(order);
    const eta=snapshot.stageIndex===TRACKING_STAGES.length-1?"Delivered (simulated)":`Expected ${formatTrackingTime(snapshot.eta)}`;
    const progress=Math.round(snapshot.stageIndex/(TRACKING_STAGES.length-1)*100);
    panel.querySelector(".tracking-status").textContent=snapshot.stage.label;
    panel.querySelector(".tracking-location").textContent=snapshot.location;
    panel.querySelector(".tracking-eta").textContent=eta;
    const bar=panel.querySelector(".tracking-progress");
    bar.setAttribute("aria-valuenow",String(progress));
    bar.firstElementChild.style.width=`${progress}%`;
    panel.querySelector("[data-tracking-steps]").innerHTML=trackingStepsMarkup(snapshot.stageIndex);
  });
}
function renderDemoPaymentReceipt(order){
  if(order.payment?.method!=="demo")return "";
  const transactionId=order.payment.transactionId||"Unavailable";
  const date=new Date(order.date).toLocaleString("en-IN",{year:"numeric",month:"short",day:"numeric",hour:"numeric",minute:"2-digit"});
  return `<section class="demo-payment-receipt" aria-label="Demo payment receipt">
    <p class="demo-receipt-stamp">DEMO PAYMENT RECEIPT · NO MONEY TRANSFERRED</p>
    <h2>Payment Successful <span>(Demo)</span></h2>
    <p>This is a simulated result for testing only. No real payment was processed or verified.</p>
    <dl>
      <div><dt>Demo transaction ID</dt><dd>${escapeHTML(transactionId)}</dd></div>
      <div><dt>Order reference</dt><dd>${escapeHTML(order.id)}</dd></div>
      <div><dt>Amount simulated</dt><dd>${money(order.total)}</dd></div>
      <div><dt>Date</dt><dd>${escapeHTML(date)}</dd></div>
    </dl>
  </section>`;
}
function renderOrders(){
  const root=document.getElementById("orders-content");
  if(!root)return;
  const all=getStore(KEYS.orders,[]);
  const orders=all;
  const placed=new URLSearchParams(location.search).get("placed");
  const placedOrder=orders.find(order=>order.id===placed);
  const emailNotificationFailed=new URLSearchParams(location.search).get("email")==="failed"||placedOrder?.emailNotificationSent===false;
  if(!orders.length){root.innerHTML='<div class="empty-cart"><h2>No orders just yet.</h2><p>Your next good read is only a few clicks away.</p><a class="button button-dark" href="books.html">Browse books</a></div>';return}
  const confirmation=placedOrder
    ?placedOrder.payment?.method==="demo"
      ?`<div class="empty-state"><h2>Demo order placed</h2><p>The order was saved for testing. No money was transferred.</p>${emailNotificationFailed?'<p class="payment-result-warning">Your order was placed, but the confirmation email could not be sent. Please contact the bookstore if you need help.</p>':""}</div>${renderDemoPaymentReceipt(placedOrder)}`
      :`<div class="empty-state"><h2>Thank you—your order is placed!</h2><p>Order ${escapeHTML(placedOrder.id)} has been saved in the bookstore database. Payment: ${escapeHTML(placedOrder.payment?.label||"Not recorded")}.</p>${emailNotificationFailed?'<p class="payment-result-warning">Your order was placed, but the confirmation email could not be sent. Please contact the bookstore if you need help.</p>':""}</div>`
    :"";
  root.innerHTML=`${confirmation}<p class="lead">Your order history</p>${orders.map((order,index)=>{
    const date=new Date(order.orderDate||order.date).toLocaleDateString("en-IN",{year:"numeric",month:"short",day:"numeric"});
    const status=["Pending","Confirmed","Shipped","Delivered","Cancelled"].includes(order.orderStatus)?order.orderStatus:"Pending";
    const canCancel=status==="Pending"&&order.payment?.method!=="razorpay";
    const detailsId=`order-details-${index}`;
    const receipt=order.id===placed?"":renderDemoPaymentReceipt(order);
    const books=order.items.map(item=>{
      const book=bookById(item.id);
      const bookName=item.bookName||item.title||book?.title||item.id;
      const author=item.author||book?.author||"";
      const unitPrice=Number.isFinite(item.price)?item.price:Number.isFinite(item.unitPrice)?item.unitPrice:Number(book?.price)||0;
      const cover=book?.image?`<img src="${escapeHTML(book.image)}" alt="Cover of ${escapeHTML(bookName)}" loading="lazy">`:"";
      return `<div class="my-order-book">${cover}<div class="my-order-book-info"><strong>${escapeHTML(bookName)}</strong><span>by ${escapeHTML(author)}</span><span>Quantity: ${item.quantity} · ${money(unitPrice)} each</span></div><strong class="my-order-book-total">${money(unitPrice*item.quantity)}</strong></div>`;
    }).join("");
    return `<article class="my-order-card">
      <div class="my-order-heading"><div><span class="eyebrow">ORDER</span><h2>${escapeHTML(order.id)}</h2></div><span class="my-order-date">${date}</span></div>
      <div class="my-order-books">${books}</div>
      <div class="my-order-facts">
        <div><span>Payment method</span><strong>${escapeHTML(order.payment?.label||"Not recorded")}</strong></div>
        <div><span>Payment status</span><strong>${escapeHTML(order.payment?.status||"Not recorded")}</strong></div>
        <div><span>Order status</span><strong class="order-status-badge status-${status.toLowerCase()}">${status}</strong></div>
        <div><span>Order total</span><strong>${money(order.totalAmount??order.total)}</strong></div>
      </div>
      <div class="my-order-actions"><button class="button button-outline" type="button" data-order-details="${detailsId}" aria-expanded="false" aria-controls="${detailsId}">View Details</button>${canCancel?`<button class="button button-outline" type="button" data-cancel-order="${escapeHTML(order.id)}">Cancel order</button>`:""}</div>
      ${status==="Pending"&&order.payment?.method==="razorpay"?'<p class="order-cancel-note">This verified online payment cannot be cancelled here. Please contact the bookstore for assistance.</p>':""}
      <div class="my-order-detail-panel" id="${detailsId}" hidden>
        <h3>Order details</h3>
        <div class="my-order-delivery">
          <div><span>Recipient</span><strong>${escapeHTML(order.name)}</strong></div>
          <div><span>Mobile</span><strong>${escapeHTML(order.delivery?.phone||"Not recorded")}</strong></div>
          <div><span>Delivery address</span><strong>${escapeHTML(order.deliveryAddress||[order.delivery?.address,order.delivery?.city].filter(Boolean).join(", ")||"Not recorded")}</strong></div>
          <div><span>Order date</span><strong>${date}</strong></div>
          <div><span>Payment method</span><strong>${escapeHTML(order.paymentMethod||order.payment?.label||"Not recorded")}</strong></div>
        </div>
        ${receipt}${status==="Cancelled"?'<p class="order-cancel-note">This order was cancelled.</p>':renderTracking(order)}
      </div>
    </article>`;
  }).join("")}`;
  root.querySelectorAll("[data-order-details]").forEach(button=>button.addEventListener("click",()=>{
    const details=root.querySelector(`#${button.getAttribute("aria-controls")}`);
    details.hidden=!details.hidden;
    button.setAttribute("aria-expanded",String(!details.hidden));
    button.textContent=details.hidden?"View Details":"Hide Details";
  }));
  root.querySelectorAll("[data-cancel-order]").forEach(button=>button.addEventListener("click",async()=>{
    const orderId=button.dataset.cancelOrder;
    if(!window.confirm("Cancel this order? This action cannot be undone."))return;
    const current=getStore(KEYS.orders,[]);
    const order=current.find(item=>item.id===orderId);
    if(!order||order.orderStatus!=="Pending"||order.payment?.method==="razorpay"){
      showToast("This order is no longer eligible for cancellation.");
      return;
    }
    try{
      await apiRequest("orders",{method:"POST",body:{operation:"cancel",id:orderId}});
      await refreshDatabaseOrders();
      renderOrders();
    }catch(error){showToast(error.message)}
  }));
  if(!window.trackingRefreshTimer)window.trackingRefreshTimer=setInterval(()=>{
    if(!databaseReady){updateTrackingPanels();return}
    refreshDatabaseOrders().then(updateTrackingPanels).catch(error=>{
      console.error("Could not refresh saved delivery tracking.",error);
      showToast("Delivery tracking could not refresh. Please try again.");
    });
  },30000);
}
async function renderWishlist(){
  const root=document.getElementById("wishlist-content");
  if(!root)return;
  try{
    const result=await apiRequest("wishlist");
    if(!result.items.length){
      root.innerHTML=`<div class="empty-cart"><h2>Your wishlist is empty.</h2><p>Save a useful book and find it here later.</p><a class="button button-dark" href="books.html">Browse books</a></div>`;
      return;
    }
    root.innerHTML=`<div class="wishlist-grid">${result.items.map(book=>{
      const image=bookById(book.id)?.image||subjectBookCover(book,0);
      return `<article class="wishlist-card"><img src="${escapeHTML(image)}" alt="${escapeHTML(book.title)}"><div class="wishlist-card-copy"><span class="book-category">${escapeHTML(book.category)}${book.semester?` · Semester ${book.semester}`:""}</span><h2>${escapeHTML(book.title)}</h2><p>by ${escapeHTML(book.author)}</p><strong>${money(Number(book.price))}</strong><div class="card-actions"><button class="small-add" type="button" data-wishlist-cart="${book.id}">Add to cart</button><button class="small-buy" type="button" data-wishlist-remove="${book.id}">Remove</button></div></div></article>`;
    }).join("")}</div>`;
    root.querySelectorAll("[data-wishlist-remove]").forEach(button=>button.addEventListener("click",async()=>{
      try{
        await apiRequest("wishlist",{method:"POST",body:{operation:"remove",id:button.dataset.wishlistRemove}});
        await renderWishlist();
      }catch(error){showToast(error.message)}
    }));
    root.querySelectorAll("[data-wishlist-cart]").forEach(button=>button.addEventListener("click",()=>addToCart(button.dataset.wishlistCart)));
  }catch(error){root.innerHTML=`<div class="empty-cart"><h2>Could not load your wishlist.</h2><p>${escapeHTML(error.message)}</p></div>`}
}
async function renderProfile(){
  const form=document.getElementById("profile-form");
  if(!form)return;
  try{
    const result=await apiRequest("profile");
    Object.entries(result.profile).forEach(([name,value])=>{
      const field=form.elements[name];
      if(field&&name!=="password")field.value=value||"";
    });
  }catch(error){
    const message=document.getElementById("profile-message");
    if(message)message.textContent=error.message;
  }
}
async function renderReviews(savedReview=null){
  const select=document.getElementById("review-book");
  const list=document.getElementById("reviews-list");
  if(select)select.innerHTML=`<option value="">Choose a book</option>${BOOKS.map(book=>`<option value="${escapeHTML(book.id)}">${escapeHTML(book.title)}</option>`).join("")}`;
  if(!list)return;
  const cardMarkup=review=>{
    const stars="★".repeat(review.rating)+"☆".repeat(5-review.rating);
    const title=review.book_name||bookById(review.book_id)?.title||"Book";
    return `<article class="review-card"><div class="review-card-head"><strong>${escapeHTML(review.customer_name)}</strong><span aria-label="${review.rating} out of 5 stars">${stars}</span></div><h3>${escapeHTML(title)}</h3><p>${escapeHTML(review.comment)}</p><time>${escapeHTML(new Date(review.created_at).toLocaleDateString("en-IN"))}</time></article>`;
  };
  try{
    const result=await apiRequest("reviews");
    list.innerHTML=result.reviews.length?result.reviews.map(cardMarkup).join(""):`<div class="empty-state"><h2>No reviews yet</h2><p>Be the first student to share a useful review.</p></div>`;
  }catch(error){
    list.innerHTML=savedReview
      ?`${cardMarkup(savedReview)}<div class="empty-state"><p>Review saved. The rest of the reviews could not be refreshed: ${escapeHTML(error.message)}</p></div>`
      :`<div class="empty-state"><p>${escapeHTML(error.message)}</p></div>`;
  }
}
let adminData=null;
async function loadAdminDashboard(){
  const loginView=document.getElementById("admin-login-view");
  const dashboard=document.getElementById("admin-dashboard-view");
  if(!loginView||!dashboard)return;
  try{
    const result=await apiRequest("admin-data");
    adminData=result;
    loginView.hidden=true;
    dashboard.hidden=false;
    renderAdminStats();
    renderAdminPanel("books");
  }catch(error){
    loginView.hidden=false;
    dashboard.hidden=true;
  }
}
function renderAdminStats(){
  const root=document.getElementById("admin-stats");
  if(!root||!adminData)return;
  root.innerHTML=[
    ["Books",adminData.stats.books],["Categories",adminData.stats.categories],["Customers",adminData.stats.customers],
    ["Orders",adminData.stats.orders],["Messages",adminData.stats.messages],["Reviews",adminData.stats.reviews]
  ].map(([label,value])=>`<div class="admin-stat"><span>${escapeHTML(label)}</span><strong>${value}</strong></div>`).join("");
}
function renderAdminPanel(tab){
  const root=document.getElementById("admin-panel");
  if(!root||!adminData)return;
  if(tab==="books"){
    root.innerHTML=`<div class="admin-book-tools"><form id="admin-book-form" class="form-card"><h2>Add or update book</h2><div class="admin-form-grid"><label>Book ID<input name="id" required maxlength="100" placeholder="unique-book-id"></label><label>Title<input name="title" required maxlength="255"></label><label>Subject<input name="subject" required maxlength="255"></label><label>Author<input name="author" required maxlength="255"></label><label>Category<select name="categoryId" required>${adminData.categories.map(category=>`<option value="${category.id}">${escapeHTML(category.name)}</option>`).join("")}</select></label><label>Semester<select name="semester"><option value="">No semester</option>${[1,2,3,4,5,6].map(number=>`<option value="${number}">${number}</option>`).join("")}</select></label><label>Price<input name="price" type="number" min="0" step="0.01" required></label><label>Description<textarea name="description" rows="3" required maxlength="5000"></textarea></label></div><button class="button button-dark" type="submit">Save book</button></form><div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Book</th><th>Category</th><th>Price</th><th>Status</th></tr></thead><tbody>${adminData.books.map(book=>`<tr><td><strong>${escapeHTML(book.title)}</strong><small>${escapeHTML(book.author)}</small></td><td>${escapeHTML(book.category)}</td><td>${money(Number(book.price))}</td><td><button class="admin-status-button" type="button" data-admin-toggle-book="${escapeHTML(book.id)}" data-active="${book.active?"1":"0"}">${book.active?"Active":"Hidden"}</button></td></tr>`).join("")}</tbody></table></div></div>`;
  }else if(tab==="categories"){
    root.innerHTML=`<div class="admin-category-tools"><form id="admin-category-form" class="form-card"><h2>Add category</h2><label>Category name<input name="name" required maxlength="100"></label><button class="button button-dark" type="submit">Add category</button></form><div class="admin-list">${adminData.categories.map(category=>`<div><strong>${escapeHTML(category.name)}</strong><button type="button" data-admin-delete-category="${category.id}">Delete</button></div>`).join("")}</div></div>`;
  }else if(tab==="customers"){
    root.innerHTML=`<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Name</th><th>Email</th><th>Joined</th><th>Action</th></tr></thead><tbody>${adminData.customers.map(customer=>`<tr><td>${escapeHTML(customer.name)}</td><td>${escapeHTML(customer.email)}</td><td>${escapeHTML(new Date(customer.created_at).toLocaleDateString("en-IN"))}</td><td><button class="admin-status-button" type="button" data-admin-delete-user="${customer.id}">Delete</button></td></tr>`).join("")}</tbody></table></div>`;
  }else if(tab==="orders"){
    root.innerHTML=`<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Status</th></tr></thead><tbody>${adminData.orders.map(order=>`<tr><td><strong>${escapeHTML(order.public_id)}</strong></td><td>${escapeHTML(order.customer_name)}<small>${escapeHTML(order.customer_email)}</small></td><td>${money(Number(order.total))}</td><td><select data-admin-order-status="${order.id}" aria-label="Order status">${["Pending","Confirmed","Shipped","Delivered","Cancelled"].map(status=>`<option${order.status===status?" selected":""}>${status}</option>`).join("")}</select></td></tr>`).join("")}</tbody></table></div>`;
  }else if(tab==="messages"){
    root.innerHTML=`<div class="admin-list admin-messages">${adminData.messages.map(message=>`<article><div><strong>${escapeHTML(message.name)}</strong><small>${escapeHTML(message.email)} · ${escapeHTML(new Date(message.created_at).toLocaleString("en-IN"))}</small></div><p>${escapeHTML(message.message)}</p><button type="button" data-admin-delete-message="${message.id}">Delete</button></article>`).join("")||"<p>No contact messages.</p>"}</div>`;
  }else{
    root.innerHTML=`<div class="admin-list admin-messages">${adminData.reviews.map(review=>`<article><div><strong>${escapeHTML(review.customer_name)}</strong><small>${escapeHTML(review.book_name)} · ${review.rating}/5</small></div><p>${escapeHTML(review.comment)}</p></article>`).join("")||"<p>No reviews.</p>"}</div>`;
  }
  bindAdminPanelEvents();
}
function bindAdminPanelEvents(){
  document.querySelectorAll("[data-admin-toggle-book]").forEach(button=>button.addEventListener("click",async()=>{
    try{await apiRequest("admin-toggle-book",{method:"POST",body:{id:button.dataset.adminToggleBook,active:button.dataset.active==="0"}});await loadAdminDashboard()}catch(error){showToast(error.message)}
  }));
  document.querySelectorAll("[data-admin-order-status]").forEach(select=>select.addEventListener("change",async()=>{
    try{await apiRequest("admin-update-order",{method:"POST",body:{id:Number(select.dataset.adminOrderStatus),status:select.value}});showToast("Order status updated.");await loadAdminDashboard()}catch(error){showToast(error.message)}
  }));
  document.querySelectorAll("[data-admin-delete-category]").forEach(button=>button.addEventListener("click",async()=>{
    if(!confirm("Delete this category?"))return;
    try{await apiRequest("admin-save-category",{method:"POST",body:{operation:"delete",id:Number(button.dataset.adminDeleteCategory)}});await loadAdminDashboard()}catch(error){showToast(error.message)}
  }));
  document.querySelectorAll("[data-admin-delete-message]").forEach(button=>button.addEventListener("click",async()=>{
    if(!confirm("Delete this message?"))return;
    try{await apiRequest("admin-delete-message",{method:"POST",body:{id:Number(button.dataset.adminDeleteMessage)}});await loadAdminDashboard()}catch(error){showToast(error.message)}
  }));
  document.querySelectorAll("[data-admin-delete-user]").forEach(button=>button.addEventListener("click",async()=>{
    if(!confirm("Delete this customer? This will remove their account-linked data."))return;
    try{await apiRequest("admin-delete-user",{method:"POST",body:{id:Number(button.dataset.adminDeleteUser)}});await loadAdminDashboard()}catch(error){showToast(error.message)}
  }));
  const bookForm=document.getElementById("admin-book-form");
  if(bookForm)bookForm.addEventListener("submit",async event=>{
    event.preventDefault();
    const data=Object.fromEntries(new FormData(bookForm).entries());
    try{
      await apiRequest("admin-save-book",{method:"POST",body:{
        id:safeTrim(data.id),title:safeTrim(data.title),subject:safeTrim(data.subject),
        author:safeTrim(data.author),categoryId:Number(data.categoryId),
        semester:data.semester,price:Number(data.price),description:safeTrim(data.description)
      }});
      await loadAdminDashboard();
      renderAdminPanel("books");
      showToast("Book saved.");
    }catch(error){showToast(error.message)}
  });
  const categoryForm=document.getElementById("admin-category-form");
  if(categoryForm)categoryForm.addEventListener("submit",async event=>{
    event.preventDefault();
    const data=Object.fromEntries(new FormData(categoryForm).entries());
    try{
      await apiRequest("admin-save-category",{method:"POST",body:{operation:"add",name:safeTrim(data.name)}});
      await loadAdminDashboard();
    }catch(error){showToast(error.message)}
  });
}
function setupForms(){
  const register=document.getElementById("register-form");
  if(register)register.addEventListener("submit",async event=>{
    event.preventDefault();
    const data=Object.fromEntries(new FormData(register).entries());
    const message=document.getElementById("register-message");
    const submitButton=register.querySelector('button[type="submit"]');
    submitButton.disabled=true;
    submitButton.textContent="Creating account…";
    try{
      const result=await apiRequest("register",{
        method:"POST",
        body:{name:safeTrim(data.name),email:safeTrim(data.email).toLowerCase(),password:data.password}
      });
      if(result.user)setStore(KEYS.user,result.user);
      localStorage.removeItem(KEYS.users);
      if(result.emailSent===false){
        message.textContent="Your account is ready, but the welcome email could not be sent.";
        submitButton.textContent="Account created";
      }else{
        message.textContent="Your account is ready. A welcome email has been sent.";
        location.href="index.html";
      }
    }catch(error){
      message.textContent=error.message;
      submitButton.disabled=false;
      submitButton.textContent="Create account";
    }
  });
  const login=document.getElementById("login-form");
  if(login)login.addEventListener("submit",async event=>{
    event.preventDefault();
    const data=Object.fromEntries(new FormData(login).entries());
    const message=document.getElementById("login-message");
    const submitButton=login.querySelector('button[type="submit"]');
    submitButton.disabled=true;
    try{
      const result=await apiRequest("login",{
        method:"POST",
        body:{email:safeTrim(data.email).toLowerCase(),password:data.password}
      });
      if(result.user)setStore(KEYS.user,result.user);
      localStorage.removeItem(KEYS.users);
      location.href="index.html";
    }catch(error){
      message.textContent=error.message;
      submitButton.disabled=false;
    }
  });
  const profile=document.getElementById("profile-form");
  if(profile)profile.addEventListener("submit",async event=>{
    event.preventDefault();
    const data=Object.fromEntries(new FormData(profile).entries());
    const message=document.getElementById("profile-message");
    const submitButton=profile.querySelector('button[type="submit"]');
    submitButton.disabled=true;
    try{
      const result=await apiRequest("profile",{method:"POST",body:{
        name:safeTrim(data.name),email:safeTrim(data.email).toLowerCase(),
        phone:safeTrim(data.phone),address:safeTrim(data.address),city:safeTrim(data.city),
        password:data.password
      }});
      setStore(KEYS.user,{name:result.profile.name,email:result.profile.email});
      message.textContent="Your profile has been updated.";
      message.classList.add("success");
      profile.elements.password.value="";
      renderHeader();
    }catch(error){message.textContent=error.message;message.classList.remove("success")}
    finally{submitButton.disabled=false}
  });
  const track=document.getElementById("track-form");
  if(track)track.addEventListener("submit",async event=>{
    event.preventDefault();
    const data=Object.fromEntries(new FormData(track).entries());
    const message=document.getElementById("track-message");
    const resultRoot=document.getElementById("track-result");
    message.textContent="";
    try{
      const result=await apiRequest("track",{parameters:{id:safeTrim(data.id).toUpperCase(),email:safeTrim(data.email).toLowerCase()}});
      const order=result.order;
      resultRoot.innerHTML=`<article class="track-result-card"><div><span class="eyebrow">ORDER ${escapeHTML(order.id)}</span><h2>${escapeHTML(order.deliveryStatus||order.status)}</h2></div><dl><div><dt>Order status</dt><dd>${escapeHTML(order.status)}</dd></div><div><dt>Payment</dt><dd>${escapeHTML(order.paymentMethod)}</dd></div><div><dt>Total</dt><dd>${money(Number(order.total))}</dd></div><div><dt>Placed</dt><dd>${escapeHTML(new Date(order.placedAt).toLocaleString("en-IN"))}</dd></div><div><dt>Current location</dt><dd>${escapeHTML(order.currentLocation||"Awaiting dispatch")}</dd></div><div><dt>Estimated delivery</dt><dd>${escapeHTML(order.estimatedDeliveryAt?new Date(order.estimatedDeliveryAt).toLocaleString("en-IN"):"To be confirmed")}</dd></div></dl></article>`;
    }catch(error){resultRoot.innerHTML="";message.textContent=error.message;message.classList.remove("success")}
  });
  const review=document.getElementById("review-form");
  if(review)review.addEventListener("submit",async event=>{
    event.preventDefault();
    const data=Object.fromEntries(new FormData(review).entries());
    const message=document.getElementById("review-message");
    const submitButton=review.querySelector('button[type="submit"]');
    submitButton.disabled=true;
    try{
      const result=await apiRequest("reviews",{method:"POST",body:{bookId:data.bookId,rating:Number(data.rating),comment:safeTrim(data.comment)}});
      message.textContent="Review Submitted Successfully!";
      message.classList.add("success");
      review.reset();
      await renderReviews(result.review);
    }catch(error){message.textContent=error.message;message.classList.remove("success")}
    finally{submitButton.disabled=false}
  });
  const adminLogin=document.getElementById("admin-login-form");
  if(adminLogin)adminLogin.addEventListener("submit",async event=>{
    event.preventDefault();
    const data=Object.fromEntries(new FormData(adminLogin).entries());
    const message=document.getElementById("admin-login-message");
    try{
      await apiRequest("admin-login",{method:"POST",body:{email:safeTrim(data.email).toLowerCase(),password:data.password}});
      adminLogin.reset();
      await loadAdminDashboard();
    }catch(error){message.textContent=error.message}
  });
  const adminLogout=document.getElementById("admin-logout");
  if(adminLogout)adminLogout.addEventListener("click",async()=>{
    try{await apiRequest("admin-logout",{method:"POST",body:{}});await loadAdminDashboard()}catch(error){showToast(error.message)}
  });
  document.querySelectorAll("[data-admin-tab]").forEach(button=>button.addEventListener("click",()=>{
    document.querySelectorAll("[data-admin-tab]").forEach(tab=>tab.classList.toggle("is-active",tab===button));
    renderAdminPanel(button.dataset.adminTab);
  }));
  const contact=document.getElementById("contact-form");
  if(contact)contact.addEventListener("submit",event=>{
    event.preventDefault();
    const message=document.getElementById("contact-message");
    const submitButton=contact.querySelector('button[type="submit"]');
    const data=Object.fromEntries(new FormData(contact).entries());
    submitButton.disabled=true;
    apiRequest("contact",{
      method:"POST",
      body:{name:safeTrim(data.name),email:safeTrim(data.email).toLowerCase(),message:safeTrim(data.message)}
    }).then(()=>{
      contact.reset();
      message.textContent="Thanks for reaching out. Your message has been received.";
      message.classList.add("success");
    }).catch(error=>{
      message.textContent=error.message;
      message.classList.remove("success");
    }).finally(()=>{submitButton.disabled=false});
  });
}
renderHeader();renderFooter();renderBooks();renderCategoryDashboard();renderGeneralKnowledgeBooks();renderDetails();renderCart();renderCheckout();renderOrders();renderPaymentResult();renderWishlist();renderProfile();renderReviews();setupForms();loadAdminDashboard();initializeDatabase();
