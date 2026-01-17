let usuarios=[];
let imagen_seleccionada="";
let dom = 'https://mural.uv.es/aljanue/CatChef';
let videos=["/src/video/Gatos Graciosos 2.mp4", "/src/video/Gatos Graciosos 3.mp4", "/src/video/Gatos Graciosos 4.mp4", "/src/video/Gatos Graciosos 5.mp4", "/src/video/Gatos Graciosos 6.mp4"];
let videoElement;
let audios=["/src/audio/Audio 1.mp3", "/src/audio/Audio 2.mp3", "/src/audio/Audio 3.mp3", "/src/audio/Audio 4.mp3", "/src/audio/Audio 5.mp3", "/src/audio/Audio 6.mp3", "/src/audio/Audio 7.mp3", "/src/audio/Audio 8.mp3", "/src/audio/Audio 9.mp3"];
let audioElement;
let openedMap=false;

let currentAudioIndex = 0;
let currentVideoIndex = 0;

document.addEventListener('DOMContentLoaded', function() {
    videoElement = document.getElementById('myVideo');
    audioElement = document.getElementById('myAudio');
    if(videoElement != null && audioElement != null){
        videoElement.src = dom+videos[currentVideoIndex];
        audioElement.src = dom+audios[currentAudioIndex];
        selectSong(-1);
    }
});
function setMap(){
    openedMap=!openedMap;
    let el = document.getElementById('map');
    if(openedMap){
        el.style.display = 'block';
    }
    else{
        el.style.display = 'none';
    }
}
function selectSong(x){
    if(x ===-1){
        audioElement.src="";
    }else{
    audioElement.src = dom+audios[x];
    currentAudioIndex = x;
    audioElement.play();
    getAll();
    }
    document.querySelectorAll('.btn-dark').forEach(function(btn) { btn.classList.remove("btn-dark");btn.classList.remove("text-white"); });
    document.getElementById(x.toString()).classList.add('btn-dark');
    document.getElementById(x.toString()).classList.add('text-white');
}
function getAll(){
    let name = document.getElementById('name');
    let duration = document.getElementById('duration');
    let time_left = document.getElementById('time_left');
    let state = document.getElementById('state');

    // Establece el nombre del audio
    name.textContent = decodeURIComponent(audioElement.src.split('/').pop());
    // Actualiza la duración y el tiempo restante cuando el metadato del audio se haya cargado
    audioElement.addEventListener('loadedmetadata', function() {
        let totalMinutes = Math.floor(audioElement.duration / 60);
        let totalSeconds = Math.floor(audioElement.duration % 60);
        duration.textContent = totalMinutes + ":" + (totalSeconds < 10 ? '0' : '') + totalSeconds;

        // Actualiza el tiempo restante cada vez que el tiempo actual cambia
        audioElement.addEventListener('timeupdate', function() {
            let remainingMinutes = Math.floor((audioElement.duration - audioElement.currentTime) / 60);
            let remainingSeconds = Math.floor((audioElement.duration - audioElement.currentTime) % 60);
            time_left.textContent = remainingMinutes + ":" + (remainingSeconds < 10 ? '0' : '') + remainingSeconds;
        });
    });

    // Actualiza el estado cuando el audio se reproduce
    audioElement.addEventListener('play', function() {
        state.textContent = 'Playing';
    });

    // Actualiza el estado cuando el audio se pausa
    audioElement.addEventListener('pause', function() {
        state.textContent = 'Paused';
    });
}
function changeVolumeSong(x){
    audioElement.volume=x;
}

function playVideo() {
    if(audioElement!==null){
        audioElement.pause();
    }
    document.querySelector('.video-container').style.border = ' 2px solid black';
    videoElement.play();
    videoElement.addEventListener('ended', nextVideo);
}

function nextVideo() {
    currentVideoIndex++;
    if (currentVideoIndex >= videos.length) {
        currentVideoIndex = 0;
    }
    videoElement.src = dom+videos[currentVideoIndex];
    videoElement.play();
}
function pauseVideo(){
    if(audioElement!==null){
        audioElement.play();
    }
    document.querySelector('.video-container').style.border = ' 2px solid red';
    videoElement.pause();
}
function stopVideo(){
    if(audioElement!==null){
        audioElement.play();
    }
    videoElement.pause();
    videoElement.currentTime = 0;
}

function changeVolume(x){
    videoElement.volume=x;
}
function muteVideo(){
    videoElement.muted=!videoElement.muted;
    if(videoElement.muted === true){
    document.getElementById('volume').value = 0;
    }else{
    document.getElementById('volume').value = 1;
    }
}
function fullScreen(){
    videoElement.requestFullscreen();
}

document.addEventListener('mousemove', function(e) {
    let semicursor = document.getElementById('semicursor');
    if(semicursor){
        semicursor.style.left = e.pageX-10 + 'px';
        semicursor.style.top = e.pageY-10 + 'px';
    
        let elementMouseIsOver = document.elementFromPoint(e.clientX, e.clientY);
    
        if (window.getComputedStyle(elementMouseIsOver).cursor === 'pointer') {
        semicursor.classList.add('pointer');
        semicursor.textContent = 'Click!';
        } else {
        semicursor.classList.remove('pointer');
        semicursor.textContent = '';
        }
    }
  });


function Welcome(){
    const title = document.querySelector('.welcome-title');
    title.innerHTML = title.textContent.split('').map((letter, i) => `<span style="animation-delay:${i * 0.2}s">${letter}</span>`).join('');
}
function invokeScript(divid)
{
	let scriptObj = divid.getElementsByTagName("SCRIPT");
	let len = scriptObj.length;

	for(let i=0; i<len; i++)
	{
		let scriptText = scriptObj[i].text;
		let scriptFile = scriptObj[i].src;
		let scriptTag = document.createElement("SCRIPT");
		
		if ((scriptFile != null) && (scriptFile != "")){
			scriptTag.src = scriptFile;
		}
		scriptTag.text = scriptText;
		if (!document.getElementsByTagName("HEAD")[0]) {
			document.createElement("HEAD").appendChild(scriptTag)
		}
		else {
			document.getElementsByTagName("HEAD")[0].appendChild(scriptTag);
		}
	}
}

function nuevaConexion()
{
	let xmlhttp=false;

	try {
		xmlhttp = new ActiveXObject("Msxml2.XMLHTTP");
	}
	catch (e)
	{
		try {
			xmlhttp = new ActiveXObject("Microsoft.XMLHTTP");
		} 
		catch (E)
		{ 
			xmlhttp = false;
		}
	}

	if (!xmlhttp && typeof XMLHttpRequest!='undefined')
	{ 
		xmlhttp = new XMLHttpRequest();
	}
	return xmlhttp; 
}


function Cargar(url, capa) {
    let contenido = document.getElementById(capa);
    let conexion = nuevaConexion();

    conexion.open("GET", url,true);
    conexion.onreadystatechange=function()
    { 
        if((conexion.readyState == 4) && (conexion.status == 200))
        {
            contenido.innerHTML = conexion.responseText;
            invokeScript(document.getElementById(capa));
            document.dispatchEvent(event);
        }
    } 
    conexion.send(null);
}

function ComprobarUsuarios(){
    let usuarios = JSON.parse(localStorage.getItem('usuarios'));

    if (usuarios && usuarios.length > 0){
        Cargar('./html/players.html', 'body');
    }
    else{
        Cargar('./html/new-player.html', 'body');
    }
}

function CrearUsuario(){
    usuarios=JSON.parse(localStorage.getItem('usuarios')) || [];
    event.preventDefault();
    let nombre = document.getElementById('nombre').value;

    if(imagen_seleccionada == ""){
        let mensaje = document.getElementById('mensaje');
        mensaje.style.display="block";
    }
    else{
        let usuario = {
            nombre: nombre,
            puntos: 0,
            imagen: imagen_seleccionada
        }
        usuarios.push(usuario);
        
        localStorage.setItem('usuarios', JSON.stringify(usuarios));

        Cargar('./html/players.html', 'body');
    }
}

function ImageSelected(img){
    let imagenes = document.querySelectorAll('.form-img');
    imagenes.forEach(function(imagen) {
        imagen.classList.remove('selected');
    });

    let imagenSeleccionada = document.querySelector(`.form-img[src='./src/img/users/${img}.avif']`);
    imagenSeleccionada.classList.add('selected');
        imagen_seleccionada = img;
}

function mostrarUsuarios() {
    let usuarios = JSON.parse(localStorage.getItem('usuarios'));

    let contenedor = document.getElementById('users');

    usuarios.forEach(function(usuario, index) {
        let divUsuario = document.createElement('div');
        divUsuario.classList.add('user-card'); 
        divUsuario.addEventListener('click', function() {
            // Guardar el usuario en el almacenamiento local
            localStorage.setItem('usuarioSeleccionado', JSON.stringify(usuario));
            // Redirigir a game.html
            window.location.href = './html/rules.html';
            console.log(localStorage.getItem('usuarioSeleccionado'));
        });

        let divImagenNombre = document.createElement('div');
        divImagenNombre.classList.add('image-name');

        let imgUsuario = document.createElement('img');
        imgUsuario.src = dom+'/src/img/users/' + usuario.imagen + '.avif';
        divImagenNombre.appendChild(imgUsuario);

        let pNombre = document.createElement('p');
        pNombre.textContent = usuario.nombre;
        divImagenNombre.appendChild(pNombre);

        divUsuario.appendChild(divImagenNombre);

        let divPuntos = document.createElement('div');
        divPuntos.classList.add('points');
        let pPuntos = document.createElement('p');
        pPuntos.textContent = usuario.puntos + ' PTS';
        divPuntos.appendChild(pPuntos);
        divUsuario.appendChild(divPuntos);

        let divEliminar = document.createElement('div');
        divEliminar.textContent = 'Delete User?';
        divEliminar.classList.add('delete-msg');
        divUsuario.appendChild(divEliminar);

        let divBotonEliminar = document.createElement('div');
        divBotonEliminar.classList.add('delete-button-container');
        let iconoPapelera = document.createElement('button');
        iconoPapelera.classList.add('delete-button');
        iconoPapelera.textContent = 'X';

        iconoPapelera.addEventListener('mouseover', function() {
            divEliminar.classList.add('delete-hover');
        });
        iconoPapelera.addEventListener('mouseout', function() {
            divEliminar.classList.remove('delete-hover');
        });

        iconoPapelera.addEventListener('click', function(event) {
            event.stopPropagation();

            usuarios.splice(index, 1);

            localStorage.setItem('usuarios', JSON.stringify(usuarios));

            divUsuario.remove();
        });
        divBotonEliminar.appendChild(iconoPapelera);
        divUsuario.appendChild(divBotonEliminar);

        contenedor.appendChild(divUsuario);
    });
}

  function ShowMenu(x){
    let el = document.getElementById(x);
    el.style.display = 'flex';
  }
  function HideMenu(x){
    let el = document.getElementById(x);
    el.style.display = 'none';
  }

