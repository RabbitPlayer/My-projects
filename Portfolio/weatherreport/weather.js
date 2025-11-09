const apiKey = "b6e7003f3f233e9be26ad83c2116530e";
const Btn = document.getElementById("Btn");
const cityInput = document.getElementById('cityInput');
const weatherResult = document.getElementById('weatherResult');
Btn.addEventListener("click",()=> {
    const city = cityInput.value;
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric&lang=en`;
    fetch(url)
        .then(res => res.json())
        .then(data =>{
            const temp = data.main.temp;
            const desc = data.weather[0].description;
            const icon = data.weather[0].icon;
            weatherResult.innerHTML = `
            <h2>Weather in ${city}</h2>
            <p>Temperature: ${temp} °C</p>
            <p>Description: ${desc}</p>
            <img src="https://openweathermap.org/img/wn/${icon}.png" alt="Weather icon">
            `
        });
});