/* ==========================================================================
   详情弹层：打开 / 关闭 / 焦点管理
   对外：AMP.modal.open(heir) / AMP.modal.close() / AMP.modal.init()
   ========================================================================== */
(function (AMP) {
  'use strict';

  const HEIR_DIR = 'assets/heirs/';
  const CONE_DIR = 'assets/lightcones/';

  const CONE_GUIDES = {
    tribbie: {
      story: '梦里，女孩缠着妈妈讲故事。妈妈把时间说成一株蒲公英，开花、结籽，再让风把种子送走。女孩猜，以后那里一定会长出一片花海。还没等到回答，她就醒了。妈妈已经消失，身边另外两个女孩却接住了这个猜想。',
      title: '画面导读｜花瓣落在谁身边',
      text: '缇宝闭着眼睛，脸旁却还有两张相似的面孔。沿着散落的花瓣从一张脸看到另一张，再去读雅努萨波利斯的梦，就能体会她说「我们」时，心里装着谁。',
      version: '3.1'
    },
    anaxa: {
      story: '实验越接近尽头，那刻夏听见的声音就越多。有人劝他惜命，有人威胁要惩罚渎神者。他握住火种，把自己的眼睛、心脏乃至整个灵魂都投进这场实验。等那些声音终于安静下来，他才在黑暗中握住自己追问的真理。',
      title: '画面导读｜双手之间的火',
      text: '那刻夏捧着一团橙红的火，火光从指缝里照亮他的脸。读到神悟树庭的论辩时，可以再看一眼这双手：对一个追问到底的学者，亲自握住答案要付出什么？',
      version: '3.2'
    },
    hyacine: {
      story: '风堇请来诊的人闭上眼睛，慢慢呼吸。她说起有花香的原野和晒暖的云，翼兽的翅下映出彩虹，病人终于睡熟。送走最后一场噩梦，她轻轻关门，门外仍是永夜和废墟。临行前，她向天空许愿，盼病房里这一点明亮也能照到众人身上。',
      title: '画面导读｜把彩虹带到病床边',
      text: '彩虹弯过风堇肩头，身边的小伊卡也被明亮的泡泡围住。画上这一小片晴空，很像她想带给病人的好天气。到了晨昏之眼，医师要照看的天空忽然变得那么大。',
      version: '3.3'
    },
    cipher: {
      story: '赛飞儿趁夜潜入古老的宝库，带着珍宝全身而退。得手后，她却只在废墟里枕着石头啃干粮，听远处圣城的人们赴宴。这样的日子还得过多久？她拨弄金币，把这个念头暂时搁下，又像千年前那样，笑着向命运放话。',
      title: '画面导读｜倒过来看这场戏',
      text: '赛飞儿整个人倒悬在画里。先看她脸上的笑，再把目光挪向从指边飞过的金光，很容易错过其中一样。龙骸古城的石板也值得这样读两遍，尤其是那些她一笑带过的话。',
      version: '3.3'
    },
    phainon: {
      story: '白厄再次走到尽头，烈日里传来熟悉的声音。有人约他明天再见，有人求他一定活下去。他记得每一句，却一次次在登顶时粉碎。面对把众人心愿推向死局的命运，他再次攀登，哪怕最后只能与它一同烧尽。',
      title: '画面导读｜光落在侧脸上',
      text: '大片深蓝衬着白厄的侧脸，金色从肩头和衣褶间穿过。画面把人留在最亮的地方。读到哀丽秘榭时，再看这张仍带着少年气的脸，会更容易想起成为英雄以前的他。',
      version: '3.4'
    },
    hysilens: {
      story: '海瑟音曾随深海的召唤起舞，最后整个舞台只剩下她。走上陆地后，她忍痛挥剑，很少再唱。直到有人邀她征服星海，她才重新举起琴弓，以为盛宴终于要开始。后来希望破灭，听众依然会为旋律沉醉，她却不确定，还有谁听得懂这首歌。',
      title: '画面导读｜水下还有谁在听',
      text: '海瑟音垂着眼，亮蓝的弧线从身前荡开，像一句歌唱完，水里还留着回声。走进斯缇科西亚的水宫，再回看这幅画，便可以把那首歌想成骑士唱给旧友听的。',
      version: '3.5'
    },
    cerydra: {
      story: '有人问刻律德菈，千年后人们会怎样记住她。后人或许会说她是暴君，是与神对弈的弃子，也有人会记得她曾为同伴的死悲伤，曾在重任面前害怕。她咽下苦涩继续前行。比起自己的身后名，她更在意所有逐火者付出的血，已经怎样改变了这个时代。',
      title: '画面导读｜落子之前',
      text: '刻律德菈戴着冠冕俯视棋盘，棋子却在画面下方投出很长的影子。顺着她的视线看，是君主在斟酌下一步；翻到斯缇科西亚的旧事，还能从海瑟音那里读到这一步怎样落进别人的一生。',
      version: '3.5'
    },
    evernight: {
      story: '长夜月在漫长的寂静里守着三月七交托的回忆。列车上熟悉的陈设、沿途的星球、伙伴的身影，让她又听见三月宣布旅程开始时的声音。远方的车灯渐渐接近，她在心里道了晚安，把继续旅行的愿望留给将来醒来的三月。',
      title: '画面导读｜隔着红线的两人',
      text: '画里两个人的脸朝向不同方向，细红线从她们之间穿过。顺着红线来回看，很难只把目光停在一个人身上。读无名泰坦大墓那一章时，也可以带着这幅构图去想长夜月与三月七的记忆。',
      version: '3.6'
    },
    danheng: {
      story: '丹恒独自行过太古大地，渡险浪、斗巨兽，仿佛又过上从前漂泊的日子。歇脚时，失去栖身之所的生灵向他聚来，伙伴说过的话也重新浮上心头。那些曾让他困扰的往事，如今成了继续向前的力量。他提枪跃起，要为这些生命守住前路。',
      title: '画面导读｜肩头的一束光',
      text: '丹恒回过头，白色衣袖从暗处伸进金光里。这个回望的姿势，很适合放在他重返翁法罗斯的路上看：前面有辉痕圣林的试炼，身后也有他一路想要守护的同伴。',
      version: '3.6'
    },
    cyrene: {
      story: '一同写下的史诗走到了最后一页。昔涟在花与飞鸟之间回望，漫长轮回里珍藏的故事都还在，三千万世的追寻也在此刻有了回应。她笑着履约，自己走回过去，让另一个人走向未来。那段共同的记忆，随对方一起抵达明天。',
      title: '画面导读｜回头时的笑',
      text: '昔涟转过脸来，粉色花瓣从她肩旁飘过。画面留住的是她还在眼前的这一刻。读完哀丽秘榭码头的告别，再回来看她的笑，光锥名字里的「此刻」便有了一个可以想起的地方。',
      version: '3.7'
    },
    aglaea: {
      story: '在阿格莱雅的织机上，每根金线都牵着一段历史，有战士的死，也有城邦兴盛的年月。她看见有些线已经断了，便挑起尚能延续的丝线，把缺口一点点补起来。织机转过千年，她也等了千年，等一个能把这些岁月织在一起的灵感。',
      title: '画面导读｜金线牵起的城',
      text: '阿格莱雅抬手，细细的金线把她和身后的衣匠牵在一起。把这幅画放回初到奥赫玛那一章看，织衣就不只是手艺：她也在把来自各处的逐火者织成能守住一座城的队伍。',
      version: '3.0'
    },
    mydei: {
      story: '仗打完了，营地里的人各自来找万敌。战士夸他的身手，孩子攥着断剑想学他，老人向他祝酒，盼着早日回乡。万敌独自走到营地边，身上还留着重生的痛。明天他得带大家继续迁徙，至于何时能回悬锋，他也没有答案。',
      title: '画面导读｜狮影与王座',
      text: '万敌身后是一头张口咆哮的赤狮，他本人却只把拳攥紧。画里最值得看的正是这种反差：到了纷争试炼之后，摆在悬锋王储面前的不只是赢下一场战斗，还有要以什么身份回到故乡。',
      version: '3.1'
    },
    castorice: {
      story: '送别仪式上，遐蝶在河边编花环。人们把遗物交给她，一册带血的书、一柄锈剑、一方绣了诗的手帕，各自带来学者、战士和诗人的往事。她记下他们生前珍惜的话，让每个人走到河边时，都有属于自己的诗与花。',
      title: '画面导读｜掌心的告别',
      text: '遐蝶托着发亮的紫花，暗色的碎片正从旁边飘离。一朵花和一缕残影靠得很近：带着这个细节去读她的冥界之行，这张画也像在问，不能挽留的人，还能怎样好好道别？',
      version: '3.2'
    }
  };

  let modal, closeBtn;
  let lastFocus = null;
  let isOpen = false;

  const el = (id) => document.getElementById(id);

  function renderConeGuide(h, isCone) {
    const guide = el('modalConeGuide');
    const title = el('modalConeGuideTitle');
    const text = el('modalConeGuideText');
    const link = el('modalConeGuideLink');
    if (!guide || !title || !text || !link) return;
    const reading = isCone ? CONE_GUIDES[h.id] : null;
    guide.hidden = !reading;
    el('modalConeStory').hidden = !reading;
    if (reading) {
      el('modalConeStoryText').textContent = reading.story;
      el('modalConeSource').href = 'https://wiki.biligame.com/sr/' + encodeURIComponent(h.cone) + '#光锥故事';
      const profile = el('modalConeProfile');
      profile.dataset.peer = h.id;
      profile.textContent = '打开' + h.name + '的档案 →';
    }
    title.textContent = reading ? reading.title : '';
    text.textContent = reading ? reading.text : '';
    if (reading) {
      link.setAttribute('href', '#chronicle-' + reading.version.replace('.', '-'));
      link.textContent = '阅读 ' + reading.version + ' 章节 ↗';
    } else {
      link.removeAttribute('href');
      link.textContent = '';
    }
  }

  function render(h, isCone) {
    // 同一张图：一张虚化做背景，一张清晰做前景
    const src = (isCone || h.id === 'cyrene' ? CONE_DIR : HEIR_DIR) + h.id + '.webp';
    const heirOnly = [
      el('modalEn'), el('modalTags'), el('modalQuote'), el('modalDetail'),
      el('modalProphecy').parentElement
    ];
    heirOnly.forEach((node) => { node.hidden = isCone; });
    el('modalIndex').textContent = isCone ? '光锥长廊' : 'NO. ' + h.numeral + '　·　黄金裔';
    el('modalName').textContent = isCone ? h.cone : h.name;
    el('modalTitle').textContent = isCone ? '对应角色：' + h.name : h.title + '　·　' + h.flame + '的火种　·　' + h.city;
    const blur = el('modalBlur');
    const photo = el('modalPhoto');
    if (blur) blur.src = src;
    if (photo) {
      photo.src = src;
      photo.alt = isCone ? '光锥《' + h.cone + '》原画' : (h.id === 'cyrene' ? '昔涟的光锥原画' : h.name + ' 的角色海报');
    }
    el('modalName').closest('.modal-body').scrollTop = 0;

    const place = document.querySelector('[data-route="' + h.id + '"]');
    const chapterLink = el('heirChapter');
    const placeLink = el('heirPlace');
    chapterLink.hidden = placeLink.hidden = isCone || !place;
    if (!isCone && place) {
      const chapter = place.closest('.echoArchive-entry');
      chapterLink.href = '#' + chapter.id;
      chapterLink.textContent = '读 ' + chapter.id.slice(-3).replace('-', '.') + ' · ' +
        chapter.querySelector('summary > span:nth-child(2)').firstChild.textContent.trim();
      placeLink.href = '#' + place.id;
      placeLink.textContent = '到' + place.dataset.place + ' →';
    }
    modal.querySelectorAll('[data-voice-owner]').forEach(section => {
      section.hidden = isCone || section.dataset.voiceOwner !== h.id;
    });
    renderConeGuide(h, isCone);
    if (isCone) return;
    el('modalEn').textContent = h.en;

    const tags = el('modalTags');
    tags.innerHTML = '';
    [h.flame + '·火种', h.city, '光锥：' + h.cone].forEach((txt) => {
      const s = document.createElement('span');
      s.textContent = txt;
      tags.appendChild(s);
    });

    const quote = el('modalQuote');
    quote.textContent = h.verse;
    quote.style.borderLeftColor = h.hue;

    el('modalDetail').textContent = h.detail || h.intro;
    el('modalProphecy').textContent = h.prophecy;
  }

  function open(h, { kind = 'heir', trigger = document.activeElement } = {}) {
    render(h, kind === 'cone');
    lastFocus = trigger;
    isOpen = true;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    closeBtn.focus({ preventScroll: true });
  }

  function close() {
    isOpen = false;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  // 焦点锁在弹层内，Tab 不会跑到背后的页面
  function trapFocus(e) {
    if (e.key !== 'Tab' || !isOpen) return;
    const focusables = Array.from(modal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')).filter(node => node.getClientRects().length);
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  function init() {
    modal = el('modal');
    if (!modal) return;
    closeBtn = modal.querySelector('.modal-close');
    modal.querySelectorAll('[data-peer]').forEach(button => {
      button.addEventListener('click', () => {
        const peer = [...window.AMPHOREUS.heirs, window.AMPHOREUS.thirteenth].find(heir => heir.id === button.dataset.peer);
        if (peer) open(peer, { trigger: lastFocus });
      });
    });

    function showDestination() {
      const target = el(location.hash.slice(1));
      if (!target || !target.matches('.echoArchive-entry, [data-route]')) return;
      target.closest('.echoArchive-entry').open = true;
      if (target.tagName === 'DETAILS') target.open = true;
      const heading = target.tagName === 'DETAILS' ? target.querySelector('summary') : target;
      heading.focus({ preventScroll: true });
      heading.scrollIntoView({ block: 'start' });
    }
    for (const link of [el('heirChapter'), el('heirPlace')]) {
      link.addEventListener('click', (event) => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        close();
        if (location.hash === link.hash) showDestination();
      });
    }
    const chapter = el('chronicle-3-1');
    chapter.querySelector('[data-mydei]').addEventListener('click', (event) => {
      open(window.AMPHOREUS.heirs.find(heir => heir.id === 'mydei'), { trigger: event.currentTarget });
    });
    window.addEventListener('hashchange', showDestination);
    showDestination();

    const guideLink = el('modalConeGuideLink');
    if (guideLink) {
      guideLink.addEventListener('click', (event) => {
        if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        const href = guideLink.getAttribute('href');
        const target = href && el(href.slice(1));
        if (!target) return;
        close();
        target.open = true;
        const summary = target.querySelector('summary');
        if (summary) summary.focus({ preventScroll: true });
      });
    }

    modal.querySelectorAll('[data-close]').forEach((node) => {
      node.addEventListener('click', close);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isOpen) close();
      trapFocus(e);
    });
  }

  AMP.modal = { open, close, init };
})(window.AMP = window.AMP || {});
