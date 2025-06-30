const userTab=document.querySelector("[data-userWeather]");
const searchTab=document.querySelector("[data-searchWeather]");
const userContainer=document.querySelector(".weather-container");
const grantAccessContainer=document.querySelector('.grant-location-container');
const searchForm=document.querySelector('[data-searchForm]');
const loadingScreen=document.querySelector('.loading-container');
const userInfoContainer=document.querySelector('.user-info-container');

//initial-variables

let currentTab=userTab;
const API_KEY="7a67f58ff91cd763db51a579dc12b36e";
currentTab.classList.add('current-tab');
getfromSessionStorage();

function switchTab(clickedTab){
    if(currentTab!=clickedTab){
        currentTab.classList.remove('current-tab');
        currentTab=clickedTab;
        currentTab.classList.add('current-tab');


        if(!searchForm.classList.contains('active')){
            //if search form container is invisible -> means currently userTab
            userInfoContainer.classList.remove('active');
            grantAccessContainer.classList.remove('active');
            searchForm.classList.add('active');
        }
        else{
            //currently on searchTab , switch to userTab 
            searchForm.classList.remove('active');
            userInfoContainer.classList.remove('active');
            //if session storage has local coordinates then we dispaly userInfoContainer and if not we display grantLocationAccess container
            getfromSessionStorage();
        }
    }
}


userTab.addEventListener('click',()=>{
    switchTab(userTab);
})

searchTab.addEventListener('click',()=>{
    switchTab(searchTab);
})


function getfromSessionStorage(){
    const localCoordinates=sessionStorage.getItem('user-coordinates');
    if(!localCoordinates){
        //local coordinates not found
        grantAccessContainer.classList.add('active');
    }
    else{
        const coordinates=JSON.parse(localCoordinates);
        fetchUserWeatherInfo(coordinates);
    }
}


async function fetchUserWeatherInfo(coordinates){
    const {lat,lon}=coordinates;
    grantAccessContainer.classList.remove('active');
    loadingScreen.classList.add('active');

    try{
        const response=await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`);
        const data= await response.json();
        if (data?.cod === "404") {
            loadingScreen.classList.remove('active');
            alert("City not found!");
            return;
        }
        loadingScreen.classList.remove('active');
        userInfoContainer.classList.add('active');
        renderWeatherInfo(data);
    }
    catch(err){
        loadingScreen.classList.remove('active');
        grantAccessContainer.classList.add('active');
        console.log("Error: ",err);
    }
}


function renderWeatherInfo(weatherInfo){
    //fetch the elements to render the data to

    const cityName=document.querySelector('[data-cityName]');
    const countryIcon=document.querySelector('[data-countryIcon]');
    const desc=document.querySelector('[data-weatherDesc]');
    const weatherIcon=document.querySelector('[data-weatherIcon]');
    const temp=document.querySelector('[data-temp]');
    const windspeed=document.querySelector('[data-windSpeed]');
    const humidity=document.querySelector('[data-humidity]');
    const cloudiness=document.querySelector('[data-cloudiness]');

    //fetch info from weatherInfo object and put in UI objects

    cityName.innerText = weatherInfo?.name;
    countryIcon.src= `https://flagcdn.com/144x108/${weatherInfo?.sys?.country.toLowerCase()}.png`;
    desc.innerText=weatherInfo?.weather?.[0]?.description;
    weatherIcon.src=`http://openweathermap.org/img/w/${weatherInfo?.weather?.[0]?.icon}.png`;
    temp.innerText=`${weatherInfo?.main?.temp} °C`;
    windspeed.innerText=`${weatherInfo?.wind?.speed} m/s`;
    humidity.innerText=`${weatherInfo?.main?.humidity}%`;
    cloudiness.innerText=`${weatherInfo?.clouds?.all}%`;
}

function getLocation(){
    if(navigator.geolocation){
        navigator.geolocation.getCurrentPosition(showPosition);
    }
    else{
        alert('No geolocation support!!');
    }
}

function showPosition(position){
    const userCoordinates={
        lat : position.coords.latitude,
        lon : position.coords.longitude
    }

    sessionStorage.setItem('user-coordinates',JSON.stringify(userCoordinates));
    fetchUserWeatherInfo(userCoordinates); 

}
const grantAccessButton=document.querySelector('[data-grantAccess]');
grantAccessButton.addEventListener('click',getLocation);

let searchInput=document.querySelector('[data-searchInput]');
searchForm.addEventListener('submit',(e)=>{
    e.preventDefault();
    if(!searchInput.value.trim()) return;
    
    fetchSearchWeatherInfo(searchInput.value);

})

async function fetchSearchWeatherInfo(city){


    loadingScreen.classList.add('active');
    userInfoContainer.classList.remove('active');
    grantAccessContainer.classList.remove('active');

    try{
        const response= await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`);
        const data=await response.json();
        if (data?.cod === "404") {
            loadingScreen.classList.remove('active');
            alert("City not found!");
            return;
        }
        loadingScreen.classList.remove('active');
        userInfoContainer.classList.add('active');
        renderWeatherInfo(data);
    }
    catch(err){
        loadingScreen.classList.remove('active');
        searchForm.classList.add('active');
        console.log("Error: ",err);
    }

}