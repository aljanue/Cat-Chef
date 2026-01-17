var usuario_seleccionado = null;
var puntos_actuales = 0;
var vidas_restantes = 5;
var burgers = ['../src/canvas/burgers/burger1.png', '../src/canvas/burgers/burger2.png', '../src/canvas/burgers/burger3.png', '../src/canvas/burgers/burger4.png', '../src/canvas/burgers/burger5.png', '../src/canvas/burgers/burger6.png'];
var burger_solution =[
    ['../src/canvas/ingredients/bread-down.png', '../src/canvas/ingredients/letuce.png', '../src/canvas/ingredients/tomato.png', '../src/canvas/ingredients/meat.png', '../src/canvas/ingredients/ketchup.png', '../src/canvas/ingredients/mustard.png', '../src/canvas/ingredients/bread-up.png'],
    ['../src/canvas/ingredients/bread-down.png', '../src/canvas/ingredients/tomato.png', '../src/canvas/ingredients/meat.png', '../src/canvas/ingredients/ketchup.png', '../src/canvas/ingredients/mustard.png', '../src/canvas/ingredients/bread-up.png'],
    ['../src/canvas/ingredients/bread-down.png', '../src/canvas/ingredients/letuce.png', '../src/canvas/ingredients/tomato.png', '../src/canvas/ingredients/meat.png', '../src/canvas/ingredients/ketchup.png', '../src/canvas/ingredients/bread-up.png'],
    ['../src/canvas/ingredients/bread-down.png', '../src/canvas/ingredients/letuce.png', '../src/canvas/ingredients/tomato.png', '../src/canvas/ingredients/meat.png', '../src/canvas/ingredients/mustard.png', '../src/canvas/ingredients/bread-up.png'],
    ['../src/canvas/ingredients/bread-down.png', '../src/canvas/ingredients/meat.png', '../src/canvas/ingredients/ketchup.png', '../src/canvas/ingredients/mustard.png', '../src/canvas/ingredients/bread-up.png'],
    ['../src/canvas/ingredients/bread-down.png',  '../src/canvas/ingredients/letuce.png', '../src/canvas/ingredients/meat.png', '../src/canvas/ingredients/ketchup.png', '../src/canvas/ingredients/bread-up.png']
];
var burger_ingredients = ['../src/canvas/ingredients/bread-down.png', '../src/canvas/ingredients/bread-up.png', '../src/canvas/ingredients/ketchup.png', '../src/canvas/ingredients/mustard.png', '../src/canvas/ingredients/letuce.png', '../src/canvas/ingredients/meat.png', '../src/canvas/ingredients/tomato.png'];
var ingredients = ['../src/canvas/ingredients/bread-down.png', '../src/canvas/ingredients/bread-up.png', '../src/canvas/ingredients/ketchup.png', '../src/canvas/ingredients/mustard.png', '../src/canvas/ingredients/letuce.png', '../src/canvas/ingredients/meat.png', '../src/canvas/ingredients/tomato.png'];
var ingredientObjects = null;
var ingredientsOnPlate = [];
var ingredientImages = [];
var isDead = false;
var burger=new Image();
var randomIndex;

var cursorX = 0;
var cursorY = 0;

const AudioContext = window.AudioContext || window.webkitAudioContext;


let points = '../src/audio/soundeffects/points.mp3';
let fail = '../src/audio/soundeffects/fail.mp3';
let ingredient = '../src/audio/soundeffects/ingredient.wav';
let sauce = '../src/audio/soundeffects/sauce.mp3';
let win = '../src/audio/soundeffects/win.wav';

let musicAudio=["../src/audio/Audio 1.mp3", "../src/audio/Audio 2.mp3", "../src/audio/Audio 3.mp3", "../src/audio/Audio 4.mp3", "../src/audio/Audio 5.mp3", "../src/audio/Audio 6.mp3", "../src/audio/Audio 7.mp3", "../src/audio/Audio 8.mp3", "../src/audio/Audio 9.mp3"];

let audioCtx, miAudio, sourceFx, fxSlider, gainNodeFx, music, musicSlider;


function ShowMenu(x){
    let el = document.getElementById(x);
    el.style.display = 'flex';
  }
  function HideMenu(x){
    let el = document.getElementById(x);
    el.style.display = 'none';
  }

window.addEventListener('load', function() {
    if(localStorage.getItem('usuarioSeleccionado') == null){
        window.location.href = '../index.html';
    } else {
        usuario_seleccionado = JSON.parse(localStorage.getItem('usuarioSeleccionado'));
    }
    randomIndex = Math.floor(Math.random() * burgers.length);
});

window.addEventListener('beforeunload', function() {
    localStorage.removeItem('usuarioSeleccionado');
});




function arraysEqual(a, b) {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; ++i) {
    if (a[i].split('/').pop() !== b[i].split('/').pop()) return false;
  }
  return true;
}

// CANVAS
window.onload = function() {
    audioCtx = new AudioContext();
    miAudio = document.getElementById('miaudio');
    music = document.getElementById('music');
    fxSlider = document.getElementById('fx');
    musicSlider = document.getElementById('musicSlider');

    music.src=musicAudio[0];
    music.play();
    music.volume = musicSlider.value;
    music.addEventListener('ended', function() {
        currentAudioIndex++;
        if (currentAudioIndex === musicAudio.length) {
            currentAudioIndex = 0;
        }
        music = musicAudio[currentAudioIndex];
        music.play();
    });

    sourceFx = audioCtx.createMediaElementSource(miAudio);

    let pointsPanner = audioCtx.createStereoPanner();
    let winPanner = audioCtx.createStereoPanner();
    let failPanner = audioCtx.createStereoPanner();
    let ingredientPanner = audioCtx.createStereoPanner();

    gainNodeFx = audioCtx.createGain();
    gainNodeFx.connect(audioCtx.destination);

    var linearValue = fxSlider.value;
    var logValue = Math.pow(10, linearValue) - 1;
    gainNodeFx.gain.value = logValue;   

    fxSlider.addEventListener('input', function() {
        var linearValue = this.value;
        var logValue = Math.pow(10, linearValue) - 1;
        gainNodeFx.gain.value = logValue;    
    });

    musicSlider.addEventListener('input', function() {
        music.volume = this.value;
    });

    var canvas = document.getElementById('gameCanvas');
    var context = canvas.getContext('2d');

    canvas.style.cursor = 'none';

    var cursorImage = new Image();
    cursorImage.src = '../src/img/cursor2.png';

    var image = new Image();
    var table = new Image();
    var plate = new Image();
    

    var less_hp = new Image();
    var more_points = new Image();
    
    var show_points = false;
    var show_hp = false;

    var msg_pos = [canvas.width/2, 0.8*canvas.height];

    function playSound(audio, panner, panValue){
        miAudio.src = audio;
        panner.pan.value = panValue;
        sourceFx.connect(gainNodeFx);
        gainNodeFx.connect(panner);
        panner.connect(audioCtx.destination);
        miAudio.play();
    }

    function resizeCanvas() {
        var rect = canvas.getBoundingClientRect();
        canvas.width = rect.width;
        canvas.height = rect.height;
        ingredientObjects = ingredients.map(function(src) {
            return {
                image: new Image(),
                x: Math.random() * canvas.width, // Posición inicial aleatoria en el eje x
                y: -100, // Comienza fuera del canvas en el eje y
                speed: Math.random() * 4 + 2.5 // Velocidad aleatoria
            };
        });
        ingredientObjects.forEach(function(ingredient, index) {
            ingredient.image.src = ingredients[index];
        });

        drawImages();
    }
    
    
    window.addEventListener('resize', resizeCanvas);

    function drawImages() {
        var imageX, imageY, imageCenterX, imageCenterY;
        context.clearRect(0, 0, canvas.width, canvas.height);
        if(canvas.width > canvas.height){
            imageX = canvas.width;
            imageY = image.height * (canvas.width / image.width);
            imageCenterX = 0;
            imageCenterY=canvas.height/2 - (imageY/2);
        }else{
            imageX = image.width * (canvas.height / image.height);
            imageY = canvas.height;
            imageCenterX = canvas.width/2 - (imageX/2);
            imageCenterY=0;
        }
        context.drawImage(image, imageCenterX, imageCenterY, imageX, imageY);
        
        ingredientObjects.forEach(function(ingredient) {
            context.drawImage(ingredient.image, ingredient.x, ingredient.y);
        });

        context.drawImage(table, 15, 0.85*canvas.height, canvas.width-30, table.height);
        var plateX = (canvas.width / 2) - 140;
        var plateY = (0.82*canvas.height);
        context.shadowColor = 'rgba(0, 0, 0, 0.7)'; // Color de la sombra
        context.shadowBlur = 10; // Desenfoque de la sombra
        context.shadowOffsetX = 15; // Desplazamiento horizontal de la sombra
        context.shadowOffsetY = 15;
        context.drawImage(plate, plateX, plateY, 280, 90);
        context.shadowColor = 'transparent';
        context.shadowBlur = 0;
        context.shadowOffsetX = 0;
        context.shadowOffsetY = 0;
        var ingredientOffset = 0;
        ingredientImages.forEach(function(img) {
            context.drawImage(img, canvas.width/2-img.width/2, 0.8*canvas.height-ingredientOffset, img.width, img.height);
            ingredientOffset += 20;
        });
        
        if (show_points && msg_pos[0] >= canvas.width) {
            show_points = false;
        }
        if(show_points){
            context.drawImage(more_points, msg_pos[0], msg_pos[1], 250, 100);
            msg_pos[0] += 10;
            msg_pos[1]-=7;
        }
        if (show_hp && msg_pos[0] >= canvas.width) {
            show_points = false;
        }
        if(show_hp){
            context.drawImage(less_hp, msg_pos[0], msg_pos[1], 150, 100);
            msg_pos[0] += 10;
            msg_pos[1]-=7;
        }

        var rectX = 15; // Posición x del rectángulo
        var rectY = 15; // Posición y del rectángulo
        var rectWidth = 120; // Ancho del rectángulo
        var rectHeight = 120; // Alto del rectángulo
        var cornerRadius = 40; // Radio de las esquinas redondeadas

        context.beginPath();
        context.moveTo(rectX + cornerRadius, rectY);
        context.arcTo(rectX + rectWidth, rectY, rectX + rectWidth, rectY + rectHeight, cornerRadius);
        context.arcTo(rectX + rectWidth, rectY + rectHeight, rectX, rectY + rectHeight, cornerRadius);
        context.arcTo(rectX, rectY + rectHeight, rectX, rectY, cornerRadius);
        context.arcTo(rectX, rectY, rectX + rectWidth, rectY, cornerRadius);
        context.closePath();

        context.lineWidth = 3; // Ajusta esto al grosor que desees
        context.strokeStyle = 'rgba(0, 0, 0)'; // Color del borde del rectángulo
        context.fillStyle = 'rgba(255, 255, 255)'; // Color de relleno del rectángulo
        context.fill();
        context.stroke();

        var rectWidth = 200; // Ancho del rectángulo
        var rectHeight = 80; // Alto del rectángulo
        var rectX = canvas.width - rectWidth -15; // Posición x del rectángulo
        var rectY = canvas.height - rectHeight -15; // Posición y del rectángulo
        var cornerRadius = 40; // Radio de las esquinas redondeadas

        context.beginPath();
        context.moveTo(rectX + cornerRadius, rectY);
        context.arcTo(rectX + rectWidth, rectY, rectX + rectWidth, rectY + rectHeight, cornerRadius);
        context.arcTo(rectX + rectWidth, rectY + rectHeight, rectX, rectY + rectHeight, cornerRadius);
        context.arcTo(rectX, rectY + rectHeight, rectX, rectY, cornerRadius);
        context.arcTo(rectX, rectY, rectX + rectWidth, rectY, cornerRadius);
        context.closePath();

        context.lineWidth = 3; // Ajusta esto al grosor que desees
        context.strokeStyle = 'rgba(0, 0, 0)'; // Color del borde del rectángulo
        context.fillStyle = 'rgba(255, 255, 255)'; // Color de relleno del rectángulo
        context.fill();
        context.stroke();


        context.font = '60px system-ui'; // Establece el tamaño y la fuente del texto
        context.fillStyle = 'black'; // Establece el color del texto
        context.textAlign = 'center'; // Centra el texto horizontalmente
        context.textBaseline = 'middle'; // Centra el texto verticalmente

        var centerX = rectX + rectWidth / 2; // Calcula el centro del rectángulo en el eje X
        var centerY = rectY + rectHeight / 2; // Calcula el centro del rectángulo en el eje Y

        context.fillText(puntos_actuales, centerX, centerY);


        context.drawImage(burger, 30, 30, 90, 90);
        
    }

    function animate() {
        context.clearRect(0, 0, canvas.width, canvas.height); // Limpia el canvas
    
        drawImages(); // Dibuja el resto del juego
    
        ingredientObjects.forEach(function(ingredient) {
            ingredient.y += ingredient.speed;
        });
        ingredientObjects.forEach(function(ingredient) {
            if (ingredient.y >= canvas.height) {
                ingredient.y = -100;
                ingredient.x = Math.random() * canvas.width;
                ingredient.speed=Math.random() * 4 + 2.5;
            }});
        context.drawImage(cursorImage, cursorX, cursorY, 50, 50); 
        if(!isDead)
            requestAnimationFrame(animate);
    }

    canvas.addEventListener('mousemove', function(e) {
        var rect = canvas.getBoundingClientRect();
        cursorX = e.clientX - rect.left; // Calcula la posición x del cursor dentro del canvas
        cursorY = e.clientY - rect.top; // Calcula la posición y del cursor dentro del canvas
        var overIngredient = ingredientObjects.find(function(ingredient) {
            return cursorX >= ingredient.x && cursorX <= ingredient.x + ingredient.image.width &&
                   cursorY >= ingredient.y && cursorY <= ingredient.y + ingredient.image.height;
        });
    
        if (overIngredient) {
            // Si el cursor está sobre un ingrediente, cambia la imagen del cursor a la del ingrediente
            cursorImage.src = '../src/img/cursor.png';
        } else {
            // Si el cursor no está sobre un ingrediente, cambia la imagen del cursor a la imagen de cursor original
            cursorImage.src = '../src/img/cursor2.png'; // Reemplaza esto con la ruta a tu imagen de cursor original
        }
    });

    canvas.addEventListener('click', function(e) {
        if(!isDead){
        var rect = canvas.getBoundingClientRect();
        var clickX = e.clientX - rect.left; // Calcula la posición x del click dentro del canvas
        var clickY = e.clientY - rect.top; // Calcula la posición y del click dentro del canvas
    
        var clickedIngredient = ingredientObjects.find(function(ingredient) {
            var ingredientCenterX = ingredient.x + ingredient.image.width / 2;
            var ingredientCenterY = ingredient.y + ingredient.image.height / 2;
            var distance = Math.sqrt(Math.pow(clickX - ingredientCenterX, 2) + Math.pow(clickY - ingredientCenterY, 2));
            return distance <= Math.max(ingredient.image.width, ingredient.image.height) / 2;
        });
    
        if (clickedIngredient) {
            var isCorrect = true;
            var ingredientCopy = clickedIngredient.image.src;
            ingredientsOnPlate.push(ingredientCopy);
            for(let i = 0; i < ingredientsOnPlate.length; i++) {
                if(ingredientsOnPlate[i].split('/').pop() !== burger_solution[randomIndex][i].split('/').pop()){
                    isCorrect = false;
                    break;
                }
            }
            if(!isCorrect){
                vidas_restantes--;
                msg_pos[0]=canvas.width/2;
                msg_pos[1]=0.8*canvas.height;
                show_score=false;
                show_hp = true;
                    if(vidas_restantes === 0){
                        let usuarios = JSON.parse(localStorage.getItem('usuarios'));
                        if(usuarios.find(usuario => usuario.nombre === usuario_seleccionado.nombre).puntos < puntos_actuales)
                            usuarios.find(usuario => usuario.nombre === usuario_seleccionado.nombre).puntos = puntos_actuales;
                        localStorage.setItem("usuarios", JSON.stringify(usuarios));
                        isDead=true;
                        canvas.style.display='none';
                        document.getElementById('game-over').style.display='flex';
                        document.getElementById('score').innerText = 'Score: '+ puntos_actuales;
                        if( puntos_actuales > usuario_seleccionado.puntos){ 
                            playSound(win, winPanner, 0);
                            document.getElementById('record').innerText = 'NEW RECORD!';
                        }
                    }else{
                        playSound(fail, failPanner, Math.random(-1, 1));
                        randomIndex = Math.floor(Math.random() * burgers.length);
                        burger.src = burgers[randomIndex];
                    }
                    ingredientsOnPlate = [];
                    ingredientImages=[];
            }else{
                if(arraysEqual(ingredientsOnPlate, burger_solution[randomIndex])){
                    console.log('Es igual');
                    show_points = true;
                    playSound(points, pointsPanner, Math.random(-1, 1));
                    msg_pos[0]=canvas.width/2;
                    msg_pos[1]=0.8*canvas.height;
                    puntos_actuales += 100;
                    randomIndex = Math.floor(Math.random() * burgers.length);
                    ingredientsOnPlate = [];
                    ingredientImages=[];
                    burger.src = burgers[randomIndex];
                }else{
                    show_hp = false;
                    console.log(ingredientCopy.split('/').pop());
                    if(ingredientCopy.split('/').pop() != 'ketchup.png' && ingredientCopy.split('/').pop() != 'mustard.png')
                        playSound(ingredient, ingredientPanner, e.clientX / window.innerWidth * 2 - 1);
                    else
                        playSound(sauce, ingredientPanner,e.clientX / window.innerWidth * 2 - 1);
                    var image = new Image();
                    image.src = ingredientCopy;
                    image.onload = function() {
                        ingredientImages.push(image);
               
                    };
                }
            }
        }
    }
    });


    image.src = '../src/canvas/bg-canvas.jpg'; 
    image.onload = drawImages;

    table.src = '../src/canvas/mesa.png'; 
    table.onload = drawImages;

    plate.src = '../src/canvas/plato.png'; 
    plate.onload = drawImages;

    less_hp.src = '../src/canvas/less-life.png';
    less_hp.onload = drawImages; 

    more_points.src = '../src/canvas/more-points.png';
    more_points.onload = drawImages;
    
    burger.src = burgers[randomIndex];
    burger.onload = drawImages;
    

    resizeCanvas();

    animate();


}





