// Edit this object with a text editor or Claude. Keep the quotes and commas.
// Local times are in the wedding time zone. Change the ceremony event for the countdown.
window.INVITATION = {
  bride: {first:'Noor', last:'Gill', parents:'Harleen & Jaswinder Gill', relation:'Daughter of'},
  groom: {first:'Arjun', last:'Bajwa', parents:'Gurpreet & Maninder Bajwa', relation:'Son of'},
  city:'Chandigarh', country:'India', symbol:'ੴ', join:'&',
  timeZone:'Asia/Kolkata', locale:'en-GB', ceremonyIndex:2,
  venues:[
    {name:'The Oberoi Sukhvilas',area:'New Chandigarh',map:'The Oberoi Sukhvilas Spa Resort, New Chandigarh'},
    {name:'Gurdwara Nada Sahib',area:'Panchkula',map:'Gurdwara Nada Sahib, Panchkula'}
  ],
  events:[
    {name:'Mehndi',date:'2028-03-03',time:'12:00',venue:0,photo:'mehndi.webp',attire:'peach-left.webp',partner:'peach-right.webp',colour:'Peach',swatches:['#d7846e','#e5aca5','#dac5ab'],tip:'Short sleeves leave your hands and arms free for henna.'},
    {name:'Jaggo',date:'2028-03-04',time:'19:00',venue:0,photo:'jaggo.webp',attire:'fuchsia-left.webp',partner:'fuchsia-right.webp',colour:'Fuchsia',swatches:['#b51357','#e62d86','#d5b44a']},
    {name:'Anand Karaj',date:'2028-03-05',time:'10:00',venue:1,photo:'ceremony.webp',attire:'blush-left.webp',partner:'blush-right.webp',colour:'Rose pink',swatches:['#b56e7c','#dcacbc','#f5dee0']},
    {name:'Reception',date:'2028-03-05',time:'19:00',venue:0,photo:'reception.webp',attire:'burgundy-left.webp',partner:'burgundy-right.webp',colour:'Burgundy',swatches:['#794041','#a15768','#cd979b']}
  ],
  photos:[
    {src:'portrait.webp',caption:'You made me laugh again'},
    {src:'mehndi.webp',caption:'In the company of friends'},
    {src:'reception.webp',caption:'A dance to remember'}
  ],
  copy:{replayHeart:'Replay the heart animation',dateDivider:'⋄',eventDivider:'♦',replayIcon:'↻',arrow:'⟵',mapIcon:'↗',ornament:'◈',
    lift:'Lift the rose',
    introduction:'The Anand Karaj of',blessing:'With the blessings of',blessedBy:'Guru Nanak Dev Ji',
    invitation:'Our families invite you to the',ceremonySuffix:'of',
    calendar:'Save the Date',slide:'Slide the rose left or tap to reveal',save:'Save wedding',saveAll:'Save all events',
    countdown:['Days','Hours','Mins','Secs'],noon:'12 noon',
    celebrations:'Celebrations',palette:'Rose & Gold',dress:'What to Wear',
    photos:'Our photographs',gallery:'Us, in bloom',where:'Meet us here',directions:'Directions',
    rsvp:'Kindly RSVP',question:'Will you join us?',name:'Your full name',yes:'Yes, with joy',no:'Sorry, I can’t',
    continue:'Continue',in:'in',validation:'Please enter your name and select a response.',
    accepted:'I would love to attend',declined:'I’m sorry I can’t attend',share:'Share reply with the hosts',unsent:'Continue without sending',
    love:'With all our love',hug:'We’re saving you a hug.',goodbye:'See you in {city}.',
    skip:'Skip',replay:'Replay',scroll:'Scroll',music:'Toggle music',menu:'Invitation menu',close:'Close',next:'Next section',
    full:'Play full invitation',add:'Save to calendar',nextPhoto:'Next photograph',
    sections:['Lift the rose','Arrival','The invitation','Save the date','Celebrations','What to wear','Photographs','Directions','RSVP','With love']
  },
  // Optional host phone with international dialing code, digits only. Empty opens the device share picker.
  whatsapp:'',
  assets:{coverSilk:'cover-silk.webp',silk:'silk.webp',bottle:'bottle.webp',rose:'rose.webp',bloom:'bloom.webp',
    garden:'garden.webp',car:'car.webp',vine:'vine.webp',meadow:'meadow.webp',temple:'temple.webp',ending:'ending.webp',audio:'sound.m4a'},
  frame:{topLeft:'top-left.webp',topRight:'top-right.webp',swag:'swag.webp',pendant:'pendant.webp',leftVine:'left-vine.webp',rightVine:'right-vine.webp',leftBird:'left-bird.webp',rightBird:'right-bird.webp',base:'base.webp'},
  overrides:{},
  theme:{coverInk:'#761239',coverGold:'#996337',heartInk:'#b20f45',wine:'#801541',ink:'#412a3b',gold:'#b48464',paper:'#f8f3ff',pink:'#edbedf',script:'Great',serif:'Cormorant'},
  motion:{heartTravel:0.64,heartPause:0.32,pendantSwing:4,speed:1,petals:12,sparkles:15,heartPetals:132,auto:false,
    // How long to hold each page AFTER its animation finishes on automatic playback.
    hold:[0.5,0.9,1.2,1.5,1.3,1.3,1.3,1.5,1.3,0]}
}
