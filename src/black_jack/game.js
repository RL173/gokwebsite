const VALUES = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K']
const SUITS = ['♠', '♥', '♣', '♦']

const CARD_MODEL = document.createElement('div');
CARD_MODEL.classList.add('card');

const DEALER = document.getElementById("dealer");
const PLAYER = document.getElementById("player");
const HIT_BUTTON = document.getElementById("hit-button");
const PASS_BUTTON = document.getElementById("pass-button");
const BUTTON_CONTAINER = document.getElementById("button-container");
const NOTICE = document.getElementById("notice");
const NEXT_HAND_BUTTON = document.getElementById("next-hand-button");

let allDecks = [];
let dealerHand = [];
let playerHand = [];
let roundActive = true;

//PART 1

const createDeck = () => {
    const deck = [];
    SUITS.forEach((suit) => {
        VALUES.forEach((value) => {
            const card = value + suit;
            deck.push(card)
        })
    })
    return deck;
}

const shuffleDecks = (num) => {
    for (let i = 0; i < num; i++) {
        const newDeck = createDeck();
        allDecks = [...allDecks, ...newDeck];
    }
}

const selectRandomCard = () => {
    const randomIndex = Math.floor(Math.random() * allDecks.length);
    const card = allDecks[randomIndex];
    allDecks.splice(randomIndex, 1)
    return card;
}

// PART 2


const dealHands = () => {
    dealerHand = [selectRandomCard(), selectRandomCard()];
    dealerHand.forEach((card, index) => {
        const newCard = CARD_MODEL.cloneNode(true);
        index === 0 ? newCard.classList.add('back') : newCard.innerHTML = card;
        (card[card.length - 1] === '♦' || card[card.length - 1] === '♥') && newCard.setAttribute('data-red', true);
        DEALER.append(newCard);
    })
    playerHand = [selectRandomCard(), selectRandomCard()];
    playerHand.forEach((card) => {
        const newCard = CARD_MODEL.cloneNode(true);
        newCard.innerHTML = card;
        (card[card.length - 1] === '♦' || card[card.length - 1] === '♥') && newCard.setAttribute('data-red', true);
        PLAYER.append(newCard);
    })
}

// PART 3

const calcValue = (hand) => {
    let value = 0;
    let hasAce = 0;
    hand.forEach((card) => {
        const cardValue = card.slice(0, -1);
        if (cardValue === 'A') {
            hasAce += 1;
        } else if (cardValue === 'K' || cardValue === 'Q' || cardValue === 'J') {
            value += 10;
        } else {
            value += Number(cardValue);
        }
    });

    value += hasAce;
    for (let i = 0; i < hasAce && value + 10 <= 21; i++) {
        value += 10;
    }

    return value;
}

const showNotice = (message) => {
    NOTICE.querySelector('p').textContent = message;
    NOTICE.style.display = 'flex';
}

const endRound = (message) => {
    roundActive = false;
    HIT_BUTTON.disabled = true;
    PASS_BUTTON.disabled = true;
    showNotice(message);
}

const appendCard = (container, card, hidden = false) => {
    const newCard = CARD_MODEL.cloneNode(true);
    if (hidden) {
        newCard.classList.add('back');
    } else {
        newCard.innerHTML = card;
        if (card.slice(-1) === '♦' || card.slice(-1) === '♥') {
            newCard.setAttribute('data-red', true);
        }
    }
    container.append(newCard);
}

const hitPlayer = () => {
    if (!roundActive) return;

    const newCard = selectRandomCard();
    playerHand.push(newCard);
    appendCard(PLAYER, newCard);
    const handValue = calcValue(playerHand);
    if (handValue > 21) {
        endRound(`Bust! Je hebt ${handValue}. De dealer wint.`);
    } else if (handValue === 21) {
        hitDealer();
    }
}

const decideWinner = () => {
    const dealerValue = calcValue(dealerHand);
    const playerValue = calcValue(playerHand);
    let message;

    if (dealerValue > 21) {
        message = `Dealer bust! Dealer: ${dealerValue}, jij: ${playerValue}. Jij wint!`;
    } else if (dealerValue === playerValue) {
        message = `Gelijkspel! Beiden hebben ${playerValue}.`;
    } else if (dealerValue > playerValue) {
        message = `Dealer wint: dealer ${dealerValue}, jij ${playerValue}.`;
    } else {
        message = `Jij wint: jij ${playerValue}, dealer ${dealerValue}.`;
    }

    endRound(message);
}

const hitDealer = () => {
    if (!roundActive) return;

    const hiddenCard = DEALER.children[0];
    hiddenCard.classList.remove("back");
    hiddenCard.innerHTML = dealerHand[0];
    if (dealerHand[0].slice(-1) === '♦' || dealerHand[0].slice(-1) === '♥') {
        hiddenCard.setAttribute('data-red', true);
    }

    let handValue = calcValue(dealerHand);
    while (handValue < 17) {
        const newCard = selectRandomCard();
        dealerHand.push(newCard);
        appendCard(DEALER, newCard);
        handValue = calcValue(dealerHand);
    }

    decideWinner();
}

HIT_BUTTON.addEventListener('click', hitPlayer);
PASS_BUTTON.addEventListener('click', hitDealer);

NEXT_HAND_BUTTON.addEventListener('click', () => {
    allDecks = [];
    dealerHand = [];
    playerHand = [];
    DEALER.replaceChildren();
    PLAYER.replaceChildren();
    NOTICE.style.display = 'none';
    roundActive = true;
    HIT_BUTTON.disabled = false;
    PASS_BUTTON.disabled = false;
    shuffleDecks(5);
    dealHands();
});

shuffleDecks(5);
dealHands()

