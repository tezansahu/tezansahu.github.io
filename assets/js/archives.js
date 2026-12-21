const $one = s => document.querySelector(s);
// Each composition uses a fixed viewBox so the words scale together on mobile.
const clouds = {
    speaking: [
        ['AI Agents',277,186,76], ['Evals',198,247,54],
        ['Copilot',370,247,47], ['Prompting',244,110,46],
        ['Agent Skills',409,66,37], ['Careers',86,219,36,-90],
        ['Generative AI',181,65,34], ['Data Science',205,291,34],
        ['MCP',410,108,35], ['Vibe Coding',413,291,29],
        ['Multi-Agent Systems',217,332,28], ['LLMs',502,186,35,90],
        ['AI Security',452,332,27], ['Memory',89,368,24],
        ['Context Engineering',282,368,24], ['Creative AI',470,368,25],
        ['Machine Learning',300,24,24], ['Productivity',36,226,26,-90],
        ['Tool Use',553,178,25,90], ['RAG',505,104,24],
        ['Startups',76,106,23], ['Cloud',529,278,23,90]
    ],
    patents: [
        ['AI Agents',246,127,74], ['Memory',173,53,47],
        ['Search',56,122,35,-90], ['Personalization',248,179,42],
        ['Autosuggest',364,53,27], ['Plugins',455,124,31,90],
        ['Conversational AI',201,218,27], ['Evaluation',392,218,28]
    ],
    papers: [
        ['Evaluation',249,126,68], ['AI Agents',220,55,51],
        ['Search',49,123,34,-90], ['Agent Skills',181,177,36],
        ['MCP',395,55,31], ['Plugins',457,123,34,90],
        ['Requirements',193,217,29], ['Assertions',361,175,24],
        ['LLM Judges',382,216,27]
    ]
};
// Keep the mobile composition readable instead of shrinking the wide arrangement.
const wideSpeaking = [
    [444,155,77], [354,223,56], [532,222,49], [410,80,44],
    [636,81,37], [48,158,33,-90], [165,52,33], [732,185,31],
    [121,105,34], [149,212,30], [433,276,28], [694,135,34],
    [733,235,27], [637,35,25], [424,31,25], [158,255,28],
    [158,157,22], [865,156,26,90], [806,96,24,90], [212,105,24],
    [262,221,22,-90], [673,277,23]
];
const wideScreen=matchMedia('(min-width: 761px)');
function topicArt(key) {
    const wide=key==='speaking' && wideScreen.matches;
    const words=wide?clouds.speaking.map(([label],i)=>[label,...wideSpeaking[i]]):clouds[key];
    const size=wide?'900 300':key==='speaking'?'580 390':'500 248';
    return `<svg class="topic-art" viewBox="0 0 ${size}" role="img" aria-label="${words.map(w=>w[0]).join(', ')}">
        ${words.map(([word,x,y,size,angle=0])=>`<text transform="translate(${x} ${y}) rotate(${angle})" font-size="${size}" text-anchor="middle">${word}</text>`).join('')}
    </svg>`;
}
const archivePage = document.body.classList.contains('archive-page');
const grid = $one('#speaking-grid');
const stats = $one('.speaking-stats');
const talkTopics = $one('.talk-topics');
if (talkTopics) {
    talkTopics.insertAdjacentHTML('beforeend', topicArt('speaking'));
    wideScreen.addEventListener('change', () => {
        talkTopics.querySelector('svg').outerHTML = topicArt('speaking');
    });
}

function showArchiveError(id,error) {
    console.error(error);
    const message=$one(id==='research'?'#themes':archivePage?'#result-count':'#speaking-grid');
    if(message)message.innerHTML='<p role="alert">Could not load the archive. <a href="">Reload this page</a></p>';
}
function renderSpeaking(){
    const count=allSpeakingData.length;
    stats.querySelectorAll('.stat-number')[1].textContent=count<10?count:`${Math.floor(count/10)*10}+`;
    if(archivePage){
        initializeSpeakingSection();
        return;
    }
    const featured=allSpeakingData.filter(item=>item.featured);
    grid.replaceChildren();
    if(!featured.length)grid.textContent='No featured talks yet.';
    for(const item of featured){
        const button=document.createElement('button');
        button.type='button';
        button.className='speaking-card';
        button.dataset.index=allSpeakingData.indexOf(item);
        button.innerHTML=`<img width="688" height="387" src="${escapeHTML(item.image)}" alt="">
            <span class="feature-info"><span class="feature-venue">${escapeHTML(item.venue.split(' | ')[0])} <span>${escapeHTML(item.date)}</span></span>
            <strong>${escapeHTML(item.title)}</strong><span>${escapeHTML(item.teaser)}</span>
            <span class="talk-action">View talk <span aria-hidden="true">&rarr;</span></span></span>`;
        grid.append(button);
    }
}
function renderResearch(){
    if(archivePage){
        renderInnovationLists();
        initInnovationModal();
        if(location.hash==='#papers' || location.hash==='#patents'){
            $one(location.hash).scrollIntoView({behavior:'instant'});
        }
        return;
    }
    const themes=$one('#themes');
    if(!allInnovationData.length){themes.textContent='No patents or papers available yet.';return}
    const patents=allInnovationData.filter(i=>i.type==='patent');
    const granted=patents.filter(i=>i.status==='granted').length;
    const total=patents.length;
    const papers=allInnovationData.filter(i=>i.type==='paper');
    themes.innerHTML=`<div>
        <div class="stat-card"><h3><span class="stat-number">${total}</span> Patents</h3>
        <span class="breakdown">${granted} granted &middot; ${total-granted} filed</span></div>
        ${topicArt('patents')}
        <a class="btn-primary" href="innovation.html#patents">View all patents</a></div>
        <div><div class="stat-card"><h3><span class="stat-number">${papers.length}</span> Research Papers</h3>
        <span class="breakdown">ICSE workshops &middot; ISEC &middot; SERI &middot; MLADS+</span></div>
        ${topicArt('papers')}
        <a class="btn-primary" href="innovation.html#papers">View all research papers</a></div>`;
}
for(const dialog of document.querySelectorAll('#speakingModal,#innovationModal')){
    const close=dialog.querySelector('[class$="-modal-close"]');
    if(!close)continue;
    dialog.setAttribute('role','dialog');
    dialog.setAttribute('aria-modal','true');
    dialog.setAttribute('aria-labelledby',dialog.querySelector('h3').id);
    close.setAttribute('role','button');
    close.setAttribute('aria-label','Close dialog');
    close.tabIndex=0;
    let trigger;
    new MutationObserver(()=>{
        if(dialog.style.display==='block'){
            trigger=document.activeElement;
            dialog.querySelector('[class$="-modal-content"]').scrollTop=0;
            close.focus({preventScroll:true});
        }else trigger?.focus({preventScroll:true});
    }).observe(dialog,{attributes:true,attributeFilter:['style']});
    dialog.addEventListener('keydown',e=>{
        if(e.target===close && ['Enter',' '].includes(e.key)){e.preventDefault();close.click()}
        if(e.key!=='Tab')return;
        const controls=[...dialog.querySelectorAll('a,button,[tabindex="0"]')].filter(c=>c.getClientRects().length);
        if(e.shiftKey && e.target===controls[0]){e.preventDefault();controls.at(-1).focus()}
        if(!e.shiftKey && e.target===controls.at(-1)){e.preventDefault();controls[0].focus()}
    });
}
