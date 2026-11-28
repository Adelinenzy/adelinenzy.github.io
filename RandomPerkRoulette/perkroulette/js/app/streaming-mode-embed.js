var perk_json;
var active_type;
let url_vars = new URL(document.location).searchParams;

function customColors() {
    if (url_vars.has("bg-c")) {
        if (url_vars.get("bg-c").includes("rgb")) {
            document.querySelector("#streaming-mode-embed").style.background = `${url_vars.get("bg-c")}`;
        } else {
            document.querySelector("#streaming-mode-embed").style.background = `#${url_vars.get("bg-c")}`;
        }
    }
    if (url_vars.has("pn-c")) {
        var x, i;
        x = document.querySelectorAll(".perk_name");
        for (i = 0; i < x.length; i++) {
            if (url_vars.get("pn-c").includes("rgb")) {
                x[i].style.color = `${url_vars.get("pn-c")}`;
            } else {
                x[i].style.color = `#${url_vars.get("pn-c")}`;
            }
        }
    }
    if (url_vars.has("ch-c")) {
        var x, i;
        x = document.querySelectorAll(".perk_character");
        for (i = 0; i < x.length; i++) {
            if (url_vars.get("ch-c").includes("rgb")) {
                x[i].style.color = `${url_vars.get("ch-c")}`;
            } else {
                x[i].style.color = `#${url_vars.get("ch-c")}`;
            }
        }
    }
}

function loadPerks() {
    var request = new XMLHttpRequest();

    if (url_vars.get("type") == "surv") {
        // chemin relatif depuis /perkroulette/streaming-mode/embed/
        request.open("GET", "../../json/survivor-perks.json?v=" + Date.now(), false);
        request.send(null);
        perk_json = JSON.parse(request.responseText);
        active_type = "surv";

    } else if (url_vars.get("type") == "kill") {
        request.open("GET", "../../json/killer-perks.json?v=" + Date.now(), false);
        request.send(null);
        perk_json = JSON.parse(request.responseText);
        active_type = "kill";
    }

    //  --- Sort perks alphabetically ---
    perk_json.perks.sort(function (a, b) {
        return a.perk_name.localeCompare(b.perk_name);
    });
}

function pickRandomPerk() {
    customColors();
    loadPerks();

    var perk_blacklist;
    if (url_vars.has("exclude")) {
        perk_blacklist = url_vars.get("exclude").split(",").map(Number);
    } else {
        perk_blacklist = [];
    }

    if (perk_blacklist.length > (perk_json.perks.length - 4)) {

        // TODO: Error: Not enough perks selected

    } else {
        var sel_perks = [];
        // Build imposé par Streamer.bot (&build-perks=Nom1|Nom2|Nom3|Nom4) : affiché tel quel
        if (!forced_query && url_vars.has("build-perks")) {
            url_vars.get("build-perks").split("|").forEach(function (name) {
                var idx = perk_json.perks.findIndex(function (p) { return p.perk_name.toLowerCase() == name.trim().toLowerCase(); });
                if (idx > -1 && sel_perks.indexOf(idx) < 0 && sel_perks.length < 4) sel_perks.push(idx);
            });
        }
        // &build-exact=1 (ou =perks) : build demandé par un viewer -> pas de complément au hasard,
        // les cases non précisées affichent "?" + "на твой выбор"
        var exact = !forced_query && (url_vars.get("build-exact") === "1" || url_vars.get("build-exact") === "perks");
        while (!exact && sel_perks.length < 4) {
            var randomnumber = Math.floor(Math.random() * (perk_json.perks.length));
            if (perk_blacklist.indexOf(randomnumber) > -1) continue;
            if (sel_perks.indexOf(randomnumber) > -1) continue;
            sel_perks[sel_perks.length] = randomnumber;
        }

        var i = 0;
        while (i < 4) {
            var id = 'p' + i.toString();
            if (url_vars.has("bg-url")) {
                document.getElementById(id).style.backgroundImage = `url("${url_vars.get("bg-url")}")`;
            } else {
                // chemin relatif vers perk_purple
                document.getElementById(id).style.backgroundImage = `url("../../css/img/perk_purple.png")`;
            }
            i++;
        }

        for (var i = 0; i < 4; i++) {
            var perk = perk_json.perks[sel_perks[i]];
            document.getElementById("p" + i).style.opacity = "";
            document.getElementById("pi" + i).classList.remove("perk_unknown");
            if (!perk) {   // case au choix du streamer (build demandé incomplet)
                document.getElementById("pn" + i).innerHTML = anyText("any-name", isRu() ? "Любой перк" : "Any perk");
                document.getElementById("pc" + i).innerHTML = anyText("any-perk", isRu() ? "на выбор стримера" : "streamer's choice");
                document.getElementById("pi" + i).style.backgroundImage = "none";
                document.getElementById("pi" + i).classList.add("perk_unknown");
                document.getElementById("pn" + i).classList.add('transparent');
                document.getElementById("pc" + i).classList.add('transparent');
                document.getElementById("p" + i).classList.add('transparent');
                continue;
            }
            var baseName = perk.perk_name.toString()
                .toLowerCase()
                .normalize("NFD")
                .replace(/ /gi, '')
                .replace(/'/gi, '')
                .replace(/-/gi, '')
                .replace(/&/gi, 'and')
                .replace(/!/gi, '')
                .replace(/:/gi, '')
                .replace(/\p{Diacritic}/gu, '');

            // chemin relatif vers les icônes (ou icône distante pour les perks récents)
            var iconPath = perk.icon_url ? perk.icon_url : `../../css/img/${active_type}/iconperks-${baseName}.png`;

            document.getElementById("pn" + i).innerHTML = trPerk(perk.perk_name);
            document.getElementById("pc" + i).innerHTML = trCharacter(perk.character);
            document.getElementById("pi" + i).style.backgroundImage = `url("${iconPath}")`;

            document.getElementById("pn" + i).classList.add('transparent');
            document.getElementById("pc" + i).classList.add('transparent');
            document.getElementById("p" + i).classList.add('transparent');
        }

        pickRandomAddons();
        fitPerkTexts();

        later(perk1an, 250);
    }
}

function perk1an() {
    document.getElementById("p0").classList.remove('transparent');

    document.getElementById("p0").classList.add('animate1');
    document.getElementById("pn0").classList.add('animate2');
    document.getElementById("pc0").classList.add('animate3');

    later(perk2an, 1000);
}

function perk2an() {
    document.getElementById("p1").classList.remove('transparent');

    document.getElementById("p1").classList.add('animate1');
    document.getElementById("pn1").classList.add('animate2');
    document.getElementById("pc1").classList.add('animate3');

    later(perk3an, 1000);
}

function perk3an() {
    document.getElementById("p2").classList.remove('transparent');

    document.getElementById("p2").classList.add('animate1');
    document.getElementById("pn2").classList.add('animate2');
    document.getElementById("pc2").classList.add('animate3');

    later(perk4an, 1000);
}

function perk4an() {
    document.getElementById("p3").classList.remove('transparent');

    document.getElementById("p3").classList.add('animate1');
    document.getElementById("pn3").classList.add('animate2');
    document.getElementById("pc3").classList.add('animate3');

    if (addons_enabled) later(addonsAn, 1000);
}

function cleanup() {
    document.getElementById("p0").classList.remove('animate1');
    document.getElementById("p1").classList.remove('animate1');
    document.getElementById("p2").classList.remove('animate1');
    document.getElementById("p3").classList.remove('animate1');

    document.getElementById("pn0").classList.remove('animate2');
    document.getElementById("pn1").classList.remove('animate2');
    document.getElementById("pn2").classList.remove('animate2');
    document.getElementById("pn3").classList.remove('animate2');

    document.getElementById("pc0").classList.remove('animate3');
    document.getElementById("pc1").classList.remove('animate3');
    document.getElementById("pc2").classList.remove('animate3');
    document.getElementById("pc3").classList.remove('animate3');
}


// ------------------------------ ADD-ONS ------------------------------
// URL params:
//   addons=0             -> masque les add-ons
//   killer=huntress      -> force le tueur (type=kill) ; noms anglais, surnoms ou noms FR acceptés
//   item=Med-Kit         -> force l'objet (type=surv) : Flashlight, Key, Map, Med-Kit, Toolbox, Fog Vial
//   ao-c=ff8800          -> couleur du texte sous le nom de l'add-on
//   build-perks=A|B|C|D  -> perks imposés (tirage fait par Streamer.bot, pour s'en souvenir dans la file)
//   build-addons=X|Y     -> add-ons imposés
//   build-exact=1        -> build demandé par un viewer : rien n'est complété au hasard (cases vides)
var addons_enabled = url_vars.get("addons") !== "0";

// Tueurs à exclure du tirage (aucun par défaut). Ex. dans l'URL : &skip=ghost face,skull merchant
var SKIPPED_KILLERS = (url_vars.get("skip") || "").split(",")
    .map(function (k) { return k.trim(); }).filter(function (k) { return k && k.toLowerCase() != "none"; });

function isSkipped(group) {
    return !!group && SKIPPED_KILLERS.some(function (k) {
        var a = k.toLowerCase().replace(/^the /, "").replace(/[^a-zа-я0-9]/g, "");
        return group.name.toLowerCase().replace(/^the /, "").replace(/[^a-z0-9]/g, "") == a;
    });
}
var forced_query = null;   // texte d'une demande Streamer.bot (prioritaire sur killer= / item=)
var anim_timers = [];

function later(fn, ms) {
    anim_timers.push(window.setTimeout(fn, ms));
}

function loadJson(path) {
    var request = new XMLHttpRequest();
    request.open("GET", path + (path.indexOf("?") < 0 ? "?v=" : "&v=") + Date.now(), false);
    request.send(null);
    return JSON.parse(request.responseText);
}


// ------------------------------ RECONNAISSANCE DU TUEUR / OBJET ------------------------------
// Texte libre accepté (ex. demande d'un viewer via Streamer.bot) : anglais, français, russe, surnoms.
// Le tueur retenu est le PREMIER cité dans le texte (les tueurs cités ensuite sont souvent des perks).
// Syntaxe des alias :  "mot"  = mot exact (ou expression de plusieurs mots)
//                      "mot*" = mot qui commence par... (gère les déclinaisons russes : дракул* -> Дракулу, Дракулой...)
//                      "?mot" = alias faible, utilisé seulement si rien d'autre n'est trouvé (ex. "они" = "ils" en russe)
var ALIAS_DATA = loadJson("../../json/aliases.json");
var ALIASES = ALIAS_DATA.aliases;

function normalizeName(s) {
    return s.toString().toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, '')
        .replace(/^\s*(the|le|la|les|l')\s*/, '').replace(/[^a-z0-9]/g, '');
}

// minuscule, sans accents latins, ё -> е, tout sauf lettres/chiffres -> espace
function normalizeText(s) {
    return " " + s.toString().toLowerCase().replace(/ё/g, "е").normalize("NFD").replace(/[̀-ͯ]/g, "")
        .normalize("NFC").replace(/[^a-z0-9Ѐ-ӿ]+/g, " ").trim() + " ";
}

// Position du premier mot du texte qui correspond à l'alias (-1 si absent)
function aliasPosition(text, alias) {
    var prefix = alias.endsWith("*");
    var a = normalizeText(alias.replace(/[*?]/g, "")).trim();
    if (!a) return -1;
    var i = text.indexOf(" " + a + (prefix ? "" : " "));
    return i;
}

function findGroup(groups, query) {
    var text = normalizeText(query);
    if (!text.trim()) return null;
    var best = null, bestPos = Infinity, bestLen = 0;
    var weak = null, weakPos = Infinity;
    groups.forEach(function (g) {
        [g.name.replace(/^The /, "")].concat(ALIASES[g.name] || []).forEach(function (alias) {
            var pos = aliasPosition(text, alias);
            if (pos < 0) return;
            var len = alias.length;
            if (alias.startsWith("?")) {
                if (pos < weakPos) { weak = g; weakPos = pos; }
            } else if (pos < bestPos || (pos == bestPos && len > bestLen)) {
                best = g; bestPos = pos; bestLen = len;
            }
        });
    });
    if (best) return best;
    if (weak) return weak;
    // dernier recours : début du nom anglais collé ("hunt" -> The Huntress)
    var q = normalizeName(query);
    if (q.length >= 3) {
        return groups.find(function (g) { return normalizeName(g.name).startsWith(q); }) || null;
    }
    return null;
}

function pickRandomAddons() {
    var row = document.getElementById("addons");
    if (!row) return;
    if (!addons_enabled) {
        row.classList.add("hidden");
        return;
    }

    var data, groups, forced, suffix;
    if (active_type == "kill") {
        data = loadJson("../../json/killer-addons.json");
        groups = data.killers;
        forced = forced_query || url_vars.get("killer");
        suffix = " Add-on";
    } else {
        data = loadJson("../../json/survivor-addons.json");
        groups = data.items;
        forced = forced_query || url_vars.get("item");
        suffix = " Add-on";
    }

    var group = forced ? findGroup(groups, forced) : null;
    if (active_type == "kill") {
        if (isSkipped(group)) group = null;
        groups = groups.filter(function (g) { return !isSkipped(g); });
    }
    if (!group) group = groups[Math.floor(Math.random() * groups.length)];

    // 2 add-ons différents du même tueur / objet
    var exactAddons = !forced_query && (url_vars.get("build-exact") === "1" || url_vars.get("build-exact") === "addons");
    var pool = group.addons.slice();
    var chosen = [];
    // Add-ons imposés par Streamer.bot (&build-addons=Nom1|Nom2)
    if (!forced_query && url_vars.has("build-addons")) {
        url_vars.get("build-addons").split("|").forEach(function (name) {
            var k = pool.findIndex(function (a) { return String(Array.isArray(a) ? a[0] : a.name).toLowerCase() == name.trim().toLowerCase(); });
            if (k > -1 && chosen.length < 2) chosen.push(pool.splice(k, 1)[0]);
        });
    }
    while (!exactAddons && chosen.length < 2 && pool.length > 0) {
        chosen.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
    }

    if (exactAddons && !url_vars.has("build-addons")) chosen = [];
    for (var i = 0; i < 2; i++) {
        var a = chosen[i];
        var wrap = document.getElementById("a" + i).parentNode;
        wrap.style.visibility = "";
        document.getElementById("ai" + i).classList.remove("addon_unknown");
        if (!a) {   // add-on au choix du streamer
            document.getElementById("a" + i).className = "addon transparent rarity-unknown";
            document.getElementById("ai" + i).style.backgroundImage = "none";
            document.getElementById("ai" + i).classList.add("addon_unknown");
            document.getElementById("an" + i).innerHTML = anyText("any-name", isRu() ? "Любой аддон" : "Any add-on");
            document.getElementById("ao" + i).innerHTML = anyText("any-addon", isRu() ? "на выбор стримера" : "streamer's choice");
            continue;
        }
        if (Array.isArray(a)) a = { name: a[0], rarity: a[1], icon: a[2] };
        var box = document.getElementById("a" + i);
        box.className = "addon transparent rarity-" + a.rarity;
        var iconUrl = /^https?:/.test(a.icon) ? a.icon : data.icon_base + a.icon;
        document.getElementById("ai" + i).style.backgroundImage = `url("${iconUrl}")`;
        document.getElementById("an" + i).innerHTML = trAddon(group.name, a.name);
        document.getElementById("ao" + i).innerHTML = isRu() ? "Аддон: " + trGroup(group.name) : group.name + suffix;

        if (url_vars.has("pn-c")) document.getElementById("an" + i).style.color = colorParam("pn-c");
        if (url_vars.has("ao-c")) document.getElementById("ao" + i).style.color = colorParam("ao-c");
        else if (url_vars.has("ch-c")) document.getElementById("ao" + i).style.color = colorParam("ch-c");
    }
}

// ---------- Langue d'affichage : &lang=ru -> noms officiels russes (json/ru-names.json) ----------
var RU_NAMES = null;
function isRu() { return url_vars.get("lang") === "ru"; }
function ruNames() {
    if (!RU_NAMES) { try { RU_NAMES = loadJson("../../json/ru-names.json"); } catch (e) { RU_NAMES = { perks: {}, characters: {}, items: {}, addons: {} }; } }
    return RU_NAMES;
}
function trPerk(name) { return isRu() ? (ruNames().perks[name] || name) : name; }
function trGroup(name) {
    if (!isRu()) return name;
    var n = ruNames();
    return n.characters[name] || n.items[name] || String(name).replace(/^The /, "");
}
function trCharacter(c) {
    if (!isRu()) return c;
    if (c === "All Characters") return "Общий перк";
    var m = String(c).match(/^(.*) Teachable Perk$/);
    return m ? "Перк: " + trGroup(m[1]) : c;
}
function trAddon(group, name) {
    if (!isRu()) return name;
    var g = ruNames().addons[group];
    return (g && g[name]) || name;
}

// Texte des cases "au choix" (modifiable par l'URL : &any-name=… &any-perk=… &any-addon=…)
function anyText(param, def) {
    var v = url_vars.has(param) ? url_vars.get(param) : def;
    return String(v).replace(/[<>&]/g, "");
}

function colorParam(name) {
    var v = url_vars.get(name);
    return v.includes("rgb") ? v : `#${v}`;
}

function addonsAn() {
    for (let i = 0; i < 2; i++) {
        later(function () {
            document.getElementById("a" + i).classList.remove('transparent');
            document.getElementById("a" + i).classList.add('animate1');
            document.getElementById("an" + i).classList.add('animate2');
            document.getElementById("ao" + i).classList.add('animate3');
        }, i * 700);
    }
}


// ------------------------------ RELANCE DU BUILD (sans recharger la page) ------------------------------
function reroll(query) {
    anim_timers.forEach(clearTimeout);
    anim_timers = [];
    forced_query = query || null;
    cleanup();
    for (var i = 0; i < 2; i++) {
        var an = document.getElementById("an" + i), ao = document.getElementById("ao" + i);
        if (an) an.classList.remove('animate2');
        if (ao) ao.classList.remove('animate3');
    }
    void document.body.offsetWidth; // relance les animations CSS
    pickRandomPerk();
}

// ------------------------------ DEMANDES DU CHAT VIA STREAMER.BOT ------------------------------
// Activer avec &sb=1 dans l'URL de la source OBS. Paramètres optionnels :
//   sb-host=127.0.0.1  sb-port=8080  sb-endpoint=/  sb-pass=motdepasse (si l'authentification est activée)
//   reward=заказ                 récompense "commande" (titre ou coût) : roulette seulement si "без билда", "рандом"...
//   cost=2222
//   random-reward=рандомный билд récompense "build aléatoire" (titre ou coût) : roulette à chaque fois
//   random-cost=5555
//   cmd=!req,!request  (commandes du chat)
//   debug=1            (affiche l'état de la connexion et la dernière demande)

// Une demande "Заказ" / !req ne lance la roulette que si le viewer laisse le build au hasard.
// Si la demande précise un build (perks / add-ons listés), elle est ignorée.
var RANDOM_MARKERS = ALIAS_DATA.random_markers;

var SURV_MARKERS = ALIAS_DATA.surv_markers;
var KILL_MARKERS = ALIAS_DATA.kill_markers;
var SURVIVOR_NAMES = ALIAS_DATA.survivor_names;

function hasAny(text, list) {
    return list.some(function (a) { return aliasPosition(text, a) >= 0; });
}

// Décide si la demande concerne cette page, et avec quel texte relancer
function handleRequest(raw, source, alwaysRandom) {
    var text = normalizeText(raw);
    // Roulette si : récompense "build aléatoire", OU "без билда / рандом…", OU aucun build précisé (juste un tueur)
    if (!alwaysRandom && !hasAny(text, RANDOM_MARKERS) && looksPrecise(raw, text)) {
        debugLog(source + " : « " + raw.slice(0, 80) + " » → build précis demandé, ignorée");
        return;
    }
    var killers = loadJson("../../json/killer-addons.json").killers;
    var killer = findGroup(killers, raw);
    var survMarker = hasAny(text, SURV_MARKERS);
    var killMarker = hasAny(text, KILL_MARKERS);
    var decision = "ignorée";

    if (active_type == "kill") {
        if (killer && isSkipped(killer) && !(survMarker && survFirst(text))) {
            decision = "tueur non joué (" + killer.name + "), ignorée";
        } else if (killer && !(survMarker && survFirst(text))) {
            decision = "tueur : " + killer.name;
            reroll(raw);
        } else if (!killer && !survMarker && (killMarker || (alwaysRandom && !looksSurvivor(text)))) {
            decision = "tueur au hasard";
            reroll(null);
        }
    } else if (active_type == "surv") {
        var items = loadJson("../../json/survivor-addons.json").items;
        var item = findGroup(items, raw);
        var survName = hasAny(text, SURVIVOR_NAMES);
        if (survMarker && (!killer || survFirst(text)) || (!killer && !killMarker && (item || survName))) {
            decision = "survivant" + (item ? " (" + item.name + ")" : "");
            reroll(item ? raw : null);
        }
    }
    debugLog(source + " : « " + raw.slice(0, 80) + " » → " + decision);
}

// Build précis : mots de build (перки, аддоны, with, без, через…) ou énumération (2 virgules / "+" / ";")
function looksPrecise(raw, text) {
    var seps = (String(raw).match(/[,+;]/g) || []).length;
    return seps >= 2 || hasAny(text, ALIAS_DATA.build_markers || []);
}

function looksSurvivor(text) {
    return hasAny(text, SURV_MARKERS) || hasAny(text, SURVIVOR_NAMES) ||
        !!findGroup(loadJson("../../json/survivor-addons.json").items, text);
}

// vrai si le mot "сурв/survivor" apparaît avant le premier tueur cité ("заказ сурва ... против хаги")
function survFirst(text) {
    var sp = Infinity, kp = Infinity;
    SURV_MARKERS.forEach(function (a) { var p = aliasPosition(text, a); if (p >= 0 && p < sp) sp = p; });
    loadJson("../../json/killer-addons.json").killers.forEach(function (g) {
        [g.name.replace(/^The /, "")].concat(ALIASES[g.name] || []).forEach(function (a) {
            if (a.startsWith("?")) return;
            var p = aliasPosition(text, a); if (p >= 0 && p < kp) kp = p;
        });
    });
    return sp < kp;
}

var debug_on = url_vars.get("debug") === "1";
function debugLog(msg) {
    if (!debug_on) return;
    var box = document.getElementById("sb-debug");
    if (!box) {
        box = document.createElement("div");
        box.id = "sb-debug";
        box.style.cssText = "position:fixed;left:8px;bottom:8px;max-width:95vw;padding:6px 10px;background:rgba(0,0,0,.75);color:#0f0;font:14px monospace;z-index:9999;white-space:pre-wrap";
        document.body.appendChild(box);
    }
    var lines = (box.textContent ? box.textContent.split("\n") : []).concat(new Date().toLocaleTimeString() + "  " + msg);
    box.textContent = lines.slice(-10).join("\n");
}

function pick(obj, paths) {
    for (var i = 0; i < paths.length; i++) {
        var v = paths[i].split(".").reduce(function (o, k) { return o == null ? undefined : o[k]; }, obj);
        if (v !== undefined && v !== null && v !== "") return v;
    }
    return undefined;
}

async function sha256b64(str) {
    var buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(str));
    return btoa(String.fromCharCode.apply(null, new Uint8Array(buf)));
}

function connectStreamerBot() {
    if (url_vars.get("sb") !== "1") return;
    var host = url_vars.get("sb-host") || "127.0.0.1";
    var port = url_vars.get("sb-port") || "8080";
    var endpoint = url_vars.get("sb-endpoint") || "/";
    var pass = url_vars.get("sb-pass") || "";
    var words = function (k, def) { return (url_vars.get(k) || def).toLowerCase().split(",").map(function (w) { return w.trim(); }).filter(Boolean); };
    var rewardWords = words("reward", "заказ");                   // "Заказ сурва/маньяка с билдом"
    var cost = Number(url_vars.get("cost") || "2222");
    var randomWords = words("random-reward", "рандомный билд");   // "Рандомный билд"
    var randomCost = Number(url_vars.get("random-cost") || "5555");
    var cmds = (url_vars.get("cmd") || "!req,!request").toLowerCase().split(",").map(function (c) { return c.trim(); }).filter(Boolean);
    var ws, retry = 2000, subscribed = false;

    function subscribe() {
        if (subscribed) return;
        subscribed = true;
        ws.send(JSON.stringify({ request: "Subscribe", id: "rpr-sub", events: { Twitch: ["RewardRedemption", "ChatMessage"] } }));
        debugLog("connecté à Streamer.bot, écoute des demandes");
    }

    function open() {
        subscribed = false;
        try { ws = new WebSocket("ws://" + host + ":" + port + endpoint); } catch (e) { debugLog("erreur WebSocket : " + e); return; }
        ws.onopen = function () { retry = 2000; debugLog("connexion…"); setTimeout(function () { if (!pass) subscribe(); }, 500); };
        ws.onclose = function () { debugLog("Streamer.bot injoignable sur " + host + ":" + port + ", nouvel essai…"); setTimeout(open, retry); retry = Math.min(retry * 2, 30000); };
        ws.onmessage = async function (msg) {
            var m; try { m = JSON.parse(msg.data); } catch (e) { return; }
            // Authentification (si activée dans Streamer.bot)
            if (m.request === "Hello") {
                if (m.authentication && pass) {
                    var secret = await sha256b64(pass + m.authentication.salt);
                    var auth = await sha256b64(secret + m.authentication.challenge);
                    ws.send(JSON.stringify({ request: "Authenticate", id: "rpr-auth", authentication: auth }));
                    setTimeout(subscribe, 300);
                } else if (m.authentication && !pass) {
                    debugLog("Streamer.bot demande un mot de passe : ajoute &sb-pass=... à l'URL");
                } else {
                    subscribe();
                }
                return;
            }
            if (m.id === "rpr-auth" && m.status && m.status !== "ok") { debugLog("mot de passe Streamer.bot refusé"); return; }
            if (!m.event || !m.data) return;
            var type = m.event.type, d = m.data;

            if (type === "RewardRedemption") {
                var title = String(pick(d, ["reward.title", "rewardTitle", "title", "rewardName"]) || "").toLowerCase();
                var rcost = Number(pick(d, ["reward.cost", "rewardCost", "cost"]) || 0);
                var input = pick(d, ["user_input", "userInput", "rawInput", "input", "user_input.message", "userInput.message"]);
                if (input && typeof input === "object") input = input.message || input.text || "";
                var isRandom = randomWords.some(function (w) { return title.indexOf(w) >= 0; }) || (randomCost && rcost === randomCost);
                var isOrder = !isRandom && (rewardWords.some(function (w) { return title.indexOf(w) >= 0; }) || (cost && rcost === cost));
                if (isRandom) handleRequest(String(input || ""), "récompense build aléatoire", true);
                else if (isOrder && input) handleRequest(String(input), "récompense заказ", false);
                else debugLog("récompense ignorée : " + title + " (" + rcost + ")");
            } else if (type === "ChatMessage") {
                var text = pick(d, ["message.message", "message.text", "text", "message"]);
                if (typeof text !== "string") return;
                var lower = text.trim().toLowerCase();
                var cmd = cmds.find(function (c) { return lower === c || lower.startsWith(c + " "); });
                if (cmd) handleRequest(text.trim().slice(cmd.length).trim(), cmd, false);
            }
        };
    }
    open();
}

window.addEventListener("load", connectStreamerBot);

// Alignement : chaque nom de perk tient sur 2 lignes max et chaque sous-titre sur 1 ligne
// (sinon le texte rétrécit), pour que les 4 colonnes restent alignées et que le bloc ne bouge pas.
function fitText(el, maxLines) {
    el.style.fontSize = "";
    el.style.lineHeight = "";
    if (!el.textContent) return;
    var cs = getComputedStyle(el);
    var fs = parseFloat(cs.fontSize);
    var ratio = (parseFloat(cs.lineHeight) || fs) / fs;
    var min = fs * 0.55;
    for (var k = 0; k < 30; k++) {
        var lines = Math.round(el.offsetHeight / (fs * ratio));
        if (lines <= maxLines && el.scrollWidth <= el.clientWidth + 1) break;
        if (fs <= min) break;
        fs *= 0.95;
        el.style.fontSize = fs + "px";
        el.style.lineHeight = (fs * ratio) + "px";
    }
}

function fitPerkTexts() {
    for (var i = 0; i < 4; i++) {
        var n = document.getElementById("pn" + i), c = document.getElementById("pc" + i);
        if (n) fitText(n, 2);
        if (c) fitText(c, 1);
    }
}

window.addEventListener("resize", fitPerkTexts);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitPerkTexts);
