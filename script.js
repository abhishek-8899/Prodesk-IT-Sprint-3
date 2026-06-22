const searchBtn = document.getElementById('searchBtn');
const searchInput = document.getElementById('searchInput');
const loading = document.getElementById('loading');
const error = document.getElementById('error');
const name = document.getElementById('name');
const bio = document.getElementById('bio');
const avatar = document.getElementById('avatar');
const joinDate = document.getElementById('joinDate');
const portfolio = document.getElementById('portfolio');
const repoList = document.getElementById('repoList');
const username = document.getElementById('username');
const repositoriesSection = document.getElementById('repositories');
const profileCard = document.getElementById('profileCard');



async function getUserData(userName) {
    if (userName.trim() === '') {
        console.error('User name cannot be empty.');
        return;
    }
    error.style.display = 'none';
    loading.style.display = 'block';

    try {
        const response = await fetch(`https://api.github.com/users/${userName}`);
        const userData = await response.json();
        loading.style.display = 'none';
        if (response.ok == false) {
            error.style.display = 'block';
            profileCard.style.display = "none";
            repositoriesSection.style.display = "none";
            return;
        }
        else {
            error.style.display = 'none';
            name.textContent = userData.name;
            username.textContent = userData.login;
            bio.textContent = userData.bio;
            avatar.src = userData.avatar_url;
            joinDate.textContent = dateFormat(userData.created_at);

            if (userData.blog) {
                portfolio.href = userData.blog;
                portfolio.textContent = userData.blog;
            } else {
                portfolio.href = '#';
                portfolio.textContent = 'No Portfolio';
            }
            const repoResponse = await fetch(userData.repos_url);
            const reposData = await repoResponse.json();
            const totalStars = reposData.reduce((a, b) => a + b.stargazers_count, 0);



            repoList.innerHTML = '';
            reposData.slice(0, 5).forEach(repo => {
                const repoItem = document.createElement('li');
                const repoLink = document.createElement('a');
                repoLink.href = repo.html_url;
                repoLink.textContent = repo.name;
                repoLink.target = '_blank';
                repoLink.style.textDecoration = 'none';
                repoItem.appendChild(repoLink);
                repoList.appendChild(repoItem);
            });
            profileCard.style.display = 'flex';
            repositoriesSection.style.display = 'block';

        }
    } catch (error) {
        loading.style.display = 'none';
        console.error('Error fetching user data:', error);
    }
}
searchBtn.addEventListener('click', () => {
    getUserData(searchInput.value);

});

function dateFormat(dateString) {
    const date = new Date(dateString);

    const months = [
        "Jan", "Feb", "Mar", "Apr",
        "May", "Jun", "Jul", "Aug",
        "Sep", "Oct", "Nov", "Dec"
    ];

    const day = date.getDate();
    const month = months[date.getMonth()];
    const year = date.getFullYear();


    return `${day} ${month} ${year}`;
}



async function getUserInfo(userName) {
    if (userName.trim() === '') {
        throw new Error('Username cannot be empty');
    }
    const response = await fetch(`https://api.github.com/users/${userName}`);
    if (!response.ok) {
        throw new Error(`User not found: ${userName}`);
    }
    const userData = await response.json();
    const repoResponse = await fetch(userData.repos_url);
    const reposData = await repoResponse.json();
    const totalStars = reposData.reduce(
        (a, b) => a + b.stargazers_count,
        0
    );

    return {
        name: userData.name,
        stars: totalStars,
        avatar: userData.avatar_url,
    };
}




async function battle(user1, user2) {
    try {
        const results = await Promise.all([
            getUserInfo(user1),
            getUserInfo(user2)
        ]);
        const userone = results[0];
        const usertwo = results[1];

        let winner;
        let loser;
        if (userone.stars >= usertwo.stars) {
            winner = userone;
            loser = usertwo;
        } else if (usertwo.stars > userone.stars) {
            winner = usertwo;
            loser = userone;
        }
        return { winner, loser };
    } catch (error) {
        console.error("Battle failed", error);
    }

}
