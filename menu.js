class Player {
    constructor(name, bestScore = 0, bestTime = 0) {
        this.name = name;
        this.bestScore = bestScore;
        this.bestTime = bestTime; // время в секундах
    }
}

class Leaderboard {

    constructor() {
        this.players =
            JSON.parse(localStorage.getItem('players')) || [];

        this.playerSelect =
            document.getElementById('playerSelect');

        this.recordsList =
            document.getElementById('recordsList');
    }

    save() {
        localStorage.setItem(
            'players',
            JSON.stringify(this.players)
        );
    }

    addPlayer(name) {
        const exists =
            this.players.find(
                player => player.name === name
            );

        if (!exists) {
            this.players.push(
                new Player(name)
            );
            this.save();
        }
    }

    loadPlayers() {
        this.playerSelect.innerHTML =
            '<option value="">Выберите игрока</option>';

        this.players.forEach(player => {
            const option =
                document.createElement('option');

            option.value = player.name;
            option.textContent = player.name;

            this.playerSelect.appendChild(option);
        });
    }

    loadRecords() {
        this.recordsList.innerHTML = '';

        const sortedPlayers =
            [...this.players].sort(
                (a, b) => b.bestScore - a.bestScore
            );

        sortedPlayers.forEach(player => {
            const li =
                document.createElement('li');

            let text = `${player.name} — ${player.bestScore}`;
            if (player.bestTime > 0) {
                text += ` (время: ${player.bestTime} сек)`;
            }
            li.textContent = text;

            this.recordsList.appendChild(li);
        });
    }
}

const leaderboard = new Leaderboard();

leaderboard.loadPlayers();
leaderboard.loadRecords();

document
    .getElementById('playButton')
    .addEventListener('click', () => {

        let selectedPlayer =
            document.getElementById('playerSelect').value;

        const newPlayer =
            document
                .getElementById('playerName')
                .value
                .trim();

        if (
            selectedPlayer === '' &&
            newPlayer === ''
        ) {
            alert(
                'Выберите игрока или создайте нового'
            );
            return;
        }

        if (selectedPlayer === '') {
            leaderboard.addPlayer(newPlayer);
            selectedPlayer = newPlayer;
            // Обновляем списки, чтобы новый игрок сразу появился
            leaderboard.loadPlayers();
            leaderboard.loadRecords();
        }

        localStorage.setItem(
            'playerName',
            selectedPlayer
        );

        window.location.href =
            'game.html';
    });