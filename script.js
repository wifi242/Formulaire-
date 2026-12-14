const NOM_FORMATEUR = "Exaucé Ngokon";
const NUMERO_WHATSAPP_FORMATEUR = "242068480983";

let dernierNiveauEstime = 'Non évalué';

document.addEventListener('DOMContentLoaded', () => {
  const dateField = document.getElementById('date_eval');
  if (dateField) {
    dateField.valueAsDate = new Date();
  }
});

const form = document.getElementById('reconnaissanceForm');
const progressFill = document.getElementById('progress-fill');
const progressText = document.getElementById('progress-text');

function updateProgress() {
  const requiredGroups = ['nom', 'age', 'etudes', 'deja_appris', 'ordinateur', 'internet', 'motivation', 'q1', 'q2', 'q3', 'q4', 'q5', 'q6', 'q7'];
  let filled = 0;

  requiredGroups.forEach(name => {
    const elements = form.elements[name];
    if (!elements) return;
    if (elements.length && elements[0] && elements[0].type === 'radio') {
      if ([...elements].some(el => el.checked)) filled++;
    } else if (elements.value && elements.value.trim() !== '') {
      filled++;
    }
  });

  const percent = Math.round((filled / requiredGroups.length) * 100);
  progressFill.style.width = percent + '%';
  progressText.textContent = percent + '%';
}

form.addEventListener('input', updateProgress);
form.addEventListener('change', updateProgress);

function corrigerTest(shouldScroll = true) {
  const quizItems = document.querySelectorAll('.quiz-item');
  let score = 0;
  const total = quizItems.length;

  quizItems.forEach(item => {
    const correctVal = item.dataset.correct;
    const explanation = item.dataset.explanation;
    const feedback = item.querySelector('.quiz-feedback');
    const options = item.querySelectorAll('input[type="radio"]');

    item.querySelectorAll('.option-card').forEach(card => {
      card.classList.remove('correct-answer', 'wrong-answer');
    });

    let selectedVal = null;
    options.forEach(opt => {
      if (opt.checked) selectedVal = opt.value;
      if (opt.value === correctVal) {
        opt.parentElement.classList.add('correct-answer');
      }
    });

    feedback.classList.add('show');

    if (selectedVal === correctVal) {
      score++;
      feedback.className = 'quiz-feedback show ok';
      feedback.innerHTML = `<strong>Bonne réponse !</strong> ${explanation}`;
    } else if (selectedVal === null) {
      feedback.className = 'quiz-feedback show ko';
      feedback.innerHTML = `<strong>Question laissée vide.</strong> ${explanation}`;
    } else {
      options.forEach(opt => {
        if (opt.checked) opt.parentElement.classList.add('wrong-answer');
      });
      feedback.className = 'quiz-feedback show ko';
      feedback.innerHTML = `<strong>Réponse incorrecte.</strong> ${explanation}`;
    }
  });

  const banner = document.getElementById('scoreBanner');
  const scoreValue = document.getElementById('scoreValue');
  const scoreRec = document.getElementById('scoreRecommendation');

  banner.classList.add('show');
  scoreValue.textContent = `${score} / ${total}`;

  let niveauText = '';
  if (score <= 2) {
    dernierNiveauEstime = 'Débutant complet';
    niveauText = 'Niveau estimé : Débutant complet — Parcours recommandé : découverte de l’ordinateur, logique et algorithmique de base.';
  } else if (score <= 5) {
    dernierNiveauEstime = 'Débutant avec quelques notions';
    niveauText = 'Niveau estimé : Débutant avec quelques notions — Parcours recommandé : consolidation algorithmique puis HTML/CSS.';
  } else {
    dernierNiveauEstime = 'Bases déjà acquises';
    niveauText = 'Niveau estimé : Bases déjà acquises — Parcours recommandé : pratique avancée en HTML/CSS et JavaScript.';
  }

  scoreRec.textContent = niveauText;
  if (shouldScroll) {
    banner.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  return `${score}/${total}`;
}

function getCheckedValues(name) {
  return [...document.querySelectorAll(`input[name="${name}"]:checked`)].map(el => el.value).join(', ');
}

function getRadioValue(name) {
  const el = document.querySelector(`input[name="${name}"]:checked`);
  return el ? el.value : '';
}

function envoyerWhatsApp() {
  const nom = document.getElementById('nom').value.trim();
  if (!nom) {
    alert('Veuillez renseigner votre nom et prénom avant d’envoyer le formulaire.');
    document.getElementById('nom').focus();
    return;
  }

  const score = corrigerTest(false);
  const age = document.getElementById('age').value.trim() || 'Non précisé';
  const tel = document.getElementById('telephone').value.trim() || 'Non précisé';
  const email = document.getElementById('email').value.trim() || 'Non précisé';
  const etudes = getRadioValue('etudes') || 'Non précisé';
  const etudesAutre = document.getElementById('etudes_autre').value.trim();
  const dejaAppris = getRadioValue('deja_appris') || 'Non précisé';
  const ordi = getRadioValue('ordinateur') || 'Non précisé';
  const langages = getCheckedValues('langages') || 'Aucun';
  const langagesPrec = document.getElementById('langages_precisions').value.trim();
  const internet = getRadioValue('internet') || 'Non précisé';
  const objectifs = getCheckedValues('objectifs') || 'Non précisés';
  const motivation = getRadioValue('motivation') || 'Non précisée';
  const dispo = getCheckedValues('dispo') || 'Non précisées';
  const attentes = document.getElementById('attentes').value.trim() || 'Aucune précision';
  const dateEval = document.getElementById('date_eval').value || '';

  const message = `Bonjour *${NOM_FORMATEUR}*, voici ma fiche de reconnaissance :

*FICHE DE RECONNAISSANCE – PROGRAMMATION*
----------------------------------------
*1. IDENTITÉ*
• *Nom :* ${nom}
• *Âge :* ${age} ans
• *Tél/WhatsApp :* ${tel}
• *Email/Ville :* ${email}
• *Études :* ${etudes}${etudesAutre ? ' (' + etudesAutre + ')' : ''}

*2. MATÉRIEL & BASES*
• *Déjà programmé :* ${dejaAppris}
• *Ordinateur :* ${ordi}
• *Langages connus :* ${langages}${langagesPrec ? ' (' + langagesPrec + ')' : ''}
• *Accès Internet :* ${internet}

*3. OBJECTIFS & DISPONIBILITÉS*
• *Objectifs :* ${objectifs}
• *Motivation :* ${motivation}
• *Disponibilités :* ${dispo}
• *Attentes :* ${attentes}

*4. RÉSULTAT DU TEST*
• *Score :* ${score}
• *Niveau estimé :* ${dernierNiveauEstime}
• *Date :* ${dateEval}`;

  const encodedMessage = encodeURIComponent(message);
  const cleanPhone = NUMERO_WHATSAPP_FORMATEUR.replace(/\D/g, '');
  const waUrl = cleanPhone
    ? `https://wa.me/${cleanPhone}?text=${encodedMessage}`
    : `https://wa.me/?text=${encodedMessage}`;

  window.open(waUrl, '_blank');
}

function exporterCSV() {
  const score = corrigerTest(false);
  const data = [
    ['Formateur', NOM_FORMATEUR],
    ['Nom et Prénom', document.getElementById('nom').value],
    ['Âge', document.getElementById('age').value],
    ['Téléphone / WhatsApp', document.getElementById('telephone').value],
    ['Email / Ville', document.getElementById('email').value],
    ['Niveau d’études', getRadioValue('etudes')],
    ['Déjà appris', getRadioValue('deja_appris')],
    ['Ordinateur', getRadioValue('ordinateur')],
    ['Langages connus', getCheckedValues('langages')],
    ['Accès Internet', getRadioValue('internet')],
    ['Objectifs', getCheckedValues('objectifs')],
    ['Motivation', getRadioValue('motivation')],
    ['Disponibilités', getCheckedValues('dispo')],
    ['Attentes', document.getElementById('attentes').value.replace(/\n/g, ' ')],
    ['Score Test', score],
    ['Niveau Estimé Automatique', dernierNiveauEstime],
    ['Signature Apprenant', document.getElementById('sig_apprenant').value],
    ['Date', document.getElementById('date_eval').value]
  ];

  const csvContent = "\uFEFF" + data.map(row => row.map(val => `"${(val || '').replace(/"/g, '""')}"`).join(';')).join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const nomFichier = (document.getElementById('nom').value.trim() || 'apprenant').replace(/\s+/g, '_');
  link.href = URL.createObjectURL(blob);
  link.download = `fiche_reconnaissance_${nomFichier}.csv`;
  link.click();
}

function reinitialiserFormulaire() {
  dernierNiveauEstime = 'Non évalué';
  document.querySelectorAll('.option-card').forEach(card => {
    card.classList.remove('correct-answer', 'wrong-answer');
  });
  document.querySelectorAll('.quiz-feedback').forEach(fb => {
    fb.classList.remove('show');
  });
  document.getElementById('scoreBanner').classList.remove('show');
  setTimeout(() => {
    document.getElementById('date_eval').valueAsDate = new Date();
    updateProgress();
  }, 50);
}