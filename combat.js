"use strict";
function combatView(D,search="",filter=""){
  const e=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const norm=s=>String(s??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
  const h=D.personagem,r=h.recursos,a=h.atributos,master=id=>D.maestrias.find(x=>x.id===id),bonus=id=>master(id)?.bonus??0;
  const cats=[["physical","Esgrima e ataques físicos","⚔"],["magic","Magias ofensivas","✦"],["defense","Defesa e cura","◇"],["technique","Técnicas de combate","◈"],["mobility","Mobilidade e utilidade","↗"],["special","Habilidades ativas","⌑"],["passive","Passivas — sem ativação","◇"],["reaction","Reações e usos condicionais","↯"]];
  const groups={"projetil-arcano":"magic","chama-errante":"magic","corte-runico":"magic","corte-da-chama-vazia":"magic","lanca-de-chama-negra-i":"magic","barreira-runica":"defense","restauracao":"defense","manto-da-chama-negra-ii":"defense","manto-da-egide-negra-i":"defense","levitacao-runica-ii":"mobility","voo-gravito-eolico-i":"mobility","lume-errante":"mobility","lume-errante-longa-duracao-i":"mobility","corte-do-elo":"special"};
  const schools={"projetil-arcano":["projecao-arcana"],"chama-errante":["chamas"],"corte-runico":["runas-engenharia-eterica","projecao-arcana"],"corte-da-chama-vazia":["chamas","combate-arcano"],"lanca-de-chama-negra-i":["chamas"],"barreira-runica":["abjuracao","runas-engenharia-eterica"],"restauracao":["restaurativa"],"manto-da-chama-negra-ii":["chamas"],"manto-da-egide-negra-i":["chamas","abjuracao","runas-engenharia-eterica"],"levitacao-runica-ii":["gravito-eolica"],"voo-gravito-eolico-i":["gravito-eolica"],"lume-errante":["luz"],"lume-errante-longa-duracao-i":["luz"],"corte-do-elo":["espiritual"]};
  const weapon=D.inventario.find(x=>x.id==="lamina-do-vazio"&&x.equipado),guard=h.tecnicas.find(x=>x.id==="guarda-e-passada");
  const guardBonus=Number(guard?.efeito.match(/\+(\d+)\s+nos/i)?.[1]??0),weaponDamage=weapon?.propriedades?.find(x=>/dano físico/i.test(x));
  const entries=[];
  const critLabel=c=>c?"Crítico "+(c.margem===20?"20":c.margem+"–20")+" · "+c.multiplicador+"x":"";
  if(weapon) entries.push({name:"Ataque básico — "+weapon.nome,cat:"physical",cost:0,metric:weaponDamage?.replace(/^\+/,"")??"Dano conforme arma",kind:"DANO DA ARMA",critico:weapon.critico,effect:"Ataque físico com espada. "+(weapon.propriedades??[]).filter(x=>!/dano físico/i.test(x)).join(" · "),formula:`d20 + ${a.des} DES + ${bonus("esgrima")} Esgrima${guardBonus?" + "+guardBonus+" Guarda e Passada, se aplicada":""}`,note:"Com Guarda e Passada em postura equilibrada: d20 + "+(a.des+bonus("esgrima")+guardBonus)+". Dano final depende das condições do golpe e da RD do alvo."});
  entries.push({name:"Esquiva / movimentação defensiva",cat:"defense",cost:null,metric:"+"+(a.des+bonus("esquiva")),kind:"MODIFICADOR SITUACIONAL",effect:"Desviar ou buscar cobertura conforme a ação declarada; a resolução e a DT dependem da situação.",formula:`d20 + ${a.des} DES + ${bonus("esquiva")} Esquiva, quando pertinente`,note:"Não aumenta automaticamente a DEF nem garante uma reação extra."});
  for(const t of h.tecnicas??[]){
    const isGuard=t.id==="guarda-e-passada",isConv=t.id==="convergencia-arcana-controlada",isDouble=t.id==="cadencia-dupla-i",passive=isGuard||isDouble||/^passiva\b/i.test(t.efeito??"");
    entries.push({name:t.nome,cat:passive?"passive":"technique",cost:passive?null:t.mp,metric:isDouble?"2 ataques/turno":isGuard?(t.efeito.match(/\+\d+/)?.[0]??"Bônus"):isConv?(t.efeito.match(/\+\d+/)?.[0]??"Bônus"):"Técnica",kind:isGuard?"ACERTO FÍSICO":isConv?"ACERTO COM ESPADA":"EFEITO",effect:t.efeito,formula:isGuard?`Ataque básico: d20 + ${a.des} DES + ${bonus("esgrima")} Esgrima + ${guardBonus} técnica`:null,note:isGuard?"Automática quando o ataque físico básico é feito em postura equilibrada; declare o ataque e a postura pertinente, não uma ativação separada.":isDouble?"Declare os dois ataques desejados; a passiva não exige ativação nem concede uma ação utilitária extra.":isConv?"Declare a ativação e acompanhe a duração e o primeiro acerto; não presumir que o efeito esteja ativo.":null});
  }
  for(const m of D.magias??[]){
    const effect=m.efeito??"",cat=groups[m.id]??"special",school=(schools[m.id]??[]).map(master).filter(Boolean),hit=(m.aperfeicoamentos??[]).filter(x=>x.bonus_acerto!=null);
    let metric,kind;
    if(cat==="magic"){metric=effect.match(/\d+\s+de dano[^ (]*/i)?.[0]??"Dano conforme efeito";kind="DANO";}
    else if(["manto-da-chama-negra-ii","manto-da-egide-negra-i"].includes(m.id)){metric=effect.match(/\+\d+\s*DEF/i)?.[0]??"Defesa";kind="PROTEÇÃO";}
    else if(m.id==="barreira-runica"){metric=effect.match(/\d+\s+de dano/i)?.[0]??"Bloqueio";kind="BLOQUEIO";}
    else if(m.id==="restauracao"){metric=effect.match(/\d+\s*HP/i)?.[0]??"Cura";kind="CURA";}
    else{metric=effect.match(/(?:até\s*)?\d+\s*(?:turnos|min|m\/turno)/i)?.[0]??"Situacional";kind="EFEITO";}
    const formula=cat==="magic"?`d20 + ${a.int} INT${school.length?" + maestria pertinente":""}${hit.length?" + "+hit.map(x=>x.bonus_acerto).join("/")+" acerto condicional":""}`:null;
    entries.push({name:m.nome,cat,cost:m.mp,variable:m.custo_variavel,metric,kind,critico:m.critico,effect,formula,limit:m.limite,note:school.length?"Maestria possível: "+school.map(x=>x.nome+" +"+x.bonus).join(" ou ")+" (apenas uma, conforme ação).":null,extra:hit.map(x=>`+${x.bonus_acerto} acerto: ${x.condicao}. ${x.limite}`).join(" ")});
  }
  for(const item of D.inventario.filter(x=>x.id==="pocao-vida"&&x.quantidade>0))entries.push({name:item.nome,cat:"defense",cost:null,metric:item.propriedades?.find(x=>/HP/i.test(x))??"Cura",kind:"CONSUMÍVEL",effect:`${item.quantidade} unidade(s) disponíveis. ${item.descricao??""}`,limit:(item.restricoes??[]).join(" · "),note:"Consumo e ação dependem da declaração do jogador."});
  // Marcos híbridos: separar o bônus permanente do uso declarado, sem duplicá-lo.
  const humanId=id=>String(id??"").split("-").map(s=>s[0]?.toUpperCase()+s.slice(1)).join(" ");
  for(const skill of h.habilidades??[]){
    const name=skill.nome||humanId(skill.id),effect=skill.efeito??"",condition=skill.condicao??"";
    if(/^Marco\s/i.test(condition)){
      const match=effect.match(/(?:^|;\s*)(1\/(?:combate|dia)\b)/i);
      const split=match?match.index:-1,always=split<0?effect:effect.slice(0,split).trim();
      if(always)entries.push({name,cat:"passive",cost:null,metric:"Marco de atributo",kind:"PASSIVA",effect:always,note:condition+". Bônus permanentes de recursos, DEF e RD já constam na ficha; não somar novamente."});
      if(match){
        const limited=effect.slice(split).replace(/^;\s*/,""),isReaction=/reaç[aã]o|após|rerrolar|errar|reduzir HP|quando iniciar/i.test(limited);
        entries.push({name:name+" — uso "+(isReaction?"condicional":"especial"),cat:"reaction",cost:null,metric:match[1].includes("dia")?"1× por dia":"1× por combate",kind:"USO DECLARADO",effect:limited,limit:match[1].includes("dia")?"Uma vez por dia ficcional.":"Uma vez por combate real.",note:"Vinculado a "+name+". Declare na janela indicada pelo efeito; não é bônus permanente nem ação extra, salvo quando expressamente previsto."});
      }
      continue;
    }
    const limit=skill.usos_disponiveis!=null&&skill.usos_por_descanso_longo!=null?skill.usos_disponiveis+"/"+skill.usos_por_descanso_longo+" usos por descanso longo":null;
    entries.push({name,cat:"special",cost:null,metric:skill.recuperacao_mp_max!=null?"Até "+skill.recuperacao_mp_max+" MP":"Situacional",kind:"HABILIDADE",effect:[effect,condition].filter(Boolean).join(" · "),limit,note:"Declare a utilização quando as condições forem satisfeitas."});
  }
  const refinementNames={"precisao-ofensiva-refinada":"Precisão Ofensiva Refinada","sustentacao-adaptativa-i":"Sustentação Adaptativa I","economia-eterica-iii":"Economia Etérica III"};
  for(const x of h.aperfeicoamentos??[]){
    const research=x.id==="sustentacao-adaptativa-i",economy=/^economia-eterica/.test(x.id),precision=x.id==="precisao-ofensiva-refinada";
    entries.push({name:refinementNames[x.id]||humanId(x.id),cat:"passive",cost:null,metric:research?"Pesquisa":economy?"−3 MP":precision?"+1 acerto":"Aperfeiçoamento",kind:"PASSIVA",effect:x.efeito,note:research?"Somente em pesquisa pertinente; não é bônus de acerto em combate.":economy?"Os custos exibidos das magias já incluem a economia; não descontar outra vez.":precision?"Aplica-se apenas às magias e condições indicadas; sem ativação separada.":null});
  }
  for(const x of h.condicoes??[])if(x.id==="alma-una"&&x.status==="ativa")entries.push({name:"Alma Una",cat:"passive",cost:null,metric:"+2 resistência mental",kind:"PASSIVA",effect:x.efeito,note:"Somente contra possessão e intrusão de identidade; não é imunidade."});
  const rows=entries.filter(x=>(!filter||x.cat===filter)&&norm([x.name,x.effect,x.kind,x.metric,x.note,x.limit].join(" ")).includes(norm(search)));
  const tile=x=>{const noMana=typeof x.cost==="number"&&x.cost>r.mp;const mode=x.cat==="passive"?"Automática":x.cat==="reaction"?"Declarar uso":"Declarar";return `<details class="entry action-entry action-${e(x.cat)}${noMana?" low-mana":""}" data-entry="${e(x.name)}"><summary><span class="entry-name">${e(x.name)}</span><span class="entry-meta"><span class="combat-value">${e(x.metric)}${x.critico?" · "+e(critLabel(x.critico)):""}</span><span class="action-cost ${noMana?"unavailable":""}">${x.cost==null?e(mode):e(x.cost+(x.variable?"+":"")+" MP")}</span></span><span class="chev" aria-hidden="true"></span></summary><div class="entry-body"><span class="activation-label activation-${e(x.cat)}">${e(mode)}</span><p class="action-effect">${e(x.effect)}</p>${x.formula?`<div class="action-formula">${e(x.formula)}</div>`:""}${x.critico?`<div class="action-formula">${e(critLabel(x.critico))} · 20 acerto garantido; 1 falha garantida.</div>`:""}${x.limit?`<div class="action-limit">Limite: ${e(x.limit)}</div>`:""}${noMana?`<div class="action-limit">Mana insuficiente no registro atual.</div>`:""}${x.note?`<p>${e(x.note)}</p>`:""}${x.extra?`<p>${e(x.extra)}</p>`:""}</div></details>`};
  function renderBoard(){
  const group=(id,source=rows,render=tile)=>{const cat=cats.find(x=>x[0]===id),items=source.filter(x=>x.cat===id);return items.length?`<section class="combat-group"><h3 class="combat-group-title">${cat[2]} ${e(cat[1])} <small>${items.length}</small></h3>${items.map(render).join("")}</section>`:""};
  const techCard=x=>{
    const t=h.tecnicas.find(t=>t.nome===x.name),g=t?.id==="guarda-e-passada",c=t?.id==="convergencia-arcana-controlada";
    const dmg=c?t.efeito.match(/\+(\d+)\s+no dano/i)?.[1]:null,duration=c?t.efeito.match(/\d+\s+turnos/i)?.[0]:null;
    return `<article class="tech-card"><div class="tech-head"><h4>${e(x.name)}</h4><span class="action-cost ${x.cost>r.mp?"unavailable":""}">${e(x.cost)} MP</span></div><div class="tech-bonuses"><div><small>${g?"ACERTO FÍSICO":c?"ACERTO COM ESPADA":"BÔNUS"}</small><strong>${e(x.metric)}</strong></div>${dmg?`<div><small>1º ACERTO · DANO</small><strong>+${e(dmg)}</strong></div>`:""}</div>${duration?`<div class="tech-tags"><span>${e(duration)}</span><span>1× por combate</span></div>`:""}<span class="activation-label activation-technique">Declarar ativação</span><p>${e(x.effect)}</p>${x.formula?`<div class="action-formula">${e(x.formula)}</div>`:""}${x.cost>r.mp?'<p class="action-limit">Mana insuficiente.</p>':""}</article>`;
  };
  const baseHit=a.des+bonus("esgrima"),conv=h.tecnicas?.find(x=>x.id==="convergencia-arcana-controlada"),convHit=Number(conv?.efeito.match(/\+(\d+)\s+em testes/i)?.[1]??0);
  const combo=(label,value,desc)=>`<div class="combo-row"><div><b>${e(label)}</b><small>${e(desc)}</small></div><strong>${e(value)}</strong></div>`;
  const quick=`<section class="quick-combos"><h3 class="combat-group-title">Bônus rápidos de acerto</h3>${combo("Espada básica","d20 + "+baseHit,"DES "+a.des+" · Esgrima +"+bonus("esgrima"))}${guard?combo("Guarda e Passada","d20 + "+(baseHit+guardBonus),"Golpe físico básico · postura equilibrada"):""}${conv?combo("Convergência","d20 + "+(baseHit+convHit),"Golpe físico básico, se ativa"):""}${guard&&conv?combo("Com ambas","d20 + "+(baseHit+guardBonus+convHit),"Se ambas forem aplicáveis na cena"):""}${combo("Bônus por PE","até +"+Math.floor(r.pe/2),"2 PE por +1 no teste")}${combo("Rerrolagens",Math.floor(r.pe/5)+" disponível(is)","5 PE por falha pré-declarada; uma por teste")}<p class="combo-note">Alternativas de gasto de PE, não cumulativas com toda a reserva. Uma maestria por teste. DT e efeitos ativos dependem da cena.</p></section>`;
  const refinements=[];
  const refined=refinements.length?`<section class="combat-group"><h3 class="combat-group-title">Aperfeiçoamentos ofensivos</h3>${refinements.map(x=>`<article class="tech-card"><h4>Precisão ofensiva refinada</h4><p>${e(x.efeito)}</p><p class="combo-note">${e((D.magias??[]).filter(m=>m.aperfeicoamentos?.some(y=>y.bonus_acerto!=null)).map(m=>m.nome).join(" · "))}</p></article>`).join("")}</section>`:"";
  const lane=(id,title,desc,content)=>`<section class="combat-lane combat-lane-${id}"><div class="lane-heading"><h3>${e(title)}</h3><p>${e(desc)}</p></div><div class="lane-scroll" data-lane="${id}" tabindex="0" aria-label="${e(title)}">${content}</div></section>`;
  const empty='<p class="empty">Nenhuma ação encontrada neste grupo.</p>';
  const left=group("physical")+group("magic");
  const middle=group("defense")+group("mobility")+group("special",rows.filter(x=>norm(x.name).includes("corte do elo")));
  const actionRules=`<section class="quick-combos"><h3 class="combat-group-title">Ações por rodada</h3>${combo("Movimento","1","Deslocamento conforme alcance e terreno")}${combo("Ação principal","1","Ataque, magia, cura, técnica ativa ou troca de equipamento")}${combo("Reação","1","Somente com gatilho e habilidade aplicáveis")}<p class="combo-note">Cadência Dupla: até dois ataques em uma principal. Passivas automáticas e exceções expressas.</p></section>`;
  const right=actionRules+group("passive")+group("reaction")+group("technique",rows,techCard)+group("special",rows.filter(x=>!norm(x.name).includes("corte do elo")))+quick;
  return `<div class="combat-board">${lane("offense","Ataques","Espada e magias ofensivas",left||empty)}${lane("support","Defesa e suporte","Cura, proteção e mobilidade",middle||empty)}${lane("tech","Passivas e técnicas","Automáticas, usos declarados e bônus de referência",right)}</div>`;
}
  return renderBoard();
}
