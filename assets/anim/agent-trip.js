/* A destination-neutral teaching model. All external data is a fixture.
   The browser actually groups activities, checks commutes and totals the estimate. */
(function(){
  const preferences={interests:['culture','outdoors'],saved:['craft'],maxCommute:30};
  const brief={destination:'selected-city',dates:'selected-dates',days:3,nights:2,budget:1000};
  const activities=[
    {id:'museum',area:'central',kind:'culture'},{id:'gallery',area:'central',kind:'culture'},
    {id:'park',area:'green',kind:'outdoors'},{id:'walk',area:'green',kind:'outdoors'},
    {id:'exhibition',area:'arts',kind:'culture'},{id:'craft',area:'arts',kind:'workshop'}
  ];
  function run({far=true,rain=false}={}){
    const calls=[];
    function call(tool,input,execute){
      const output=execute(input);
      calls.push({tool,input,output});
      return output;
    }
    const prefs=call('local.preferences',{},()=>({...preferences}));
    const areas=call('maps.places',{city:brief.destination,interests:prefs.interests,saved:prefs.saved},q=>{
      const groups={};
      for(const a of activities.filter(a=>q.interests.includes(a.kind)||q.saved.includes(a.id)))(groups[a.area]||=[]).push(a.id);
      return groups;
    });
    const skies=call('weather.forecast',{city:brief.destination,dates:brief.dates},()=>rain?['dry','wet','dry']:['dry','dry','wet']);
    const order=skies[1]==='dry'?['central','green','arts']:['central','arts','green'];
    const lodgingLimit=brief.budget*.5/brief.nights;
    const offers=[
      {hotel:'A',address:'location-A',area:'central',nightly:185,available:true},
      {hotel:'B',address:'location-B',area:'arts',nightly:210,available:true}
    ];
    const routeData={'location-A':far?[45,39,42]:[18,24,20],'location-B':[16,22,15]};
    let hotel,commutes;
    const candidates=[];
    for(const area of order.filter(k=>k!=='green')){
      hotel=call('hotel.search',{area,dates:brief.dates,nights:brief.nights,maxNightly:lodgingLimit},
        q=>offers.find(h=>h.area===q.area&&h.available&&h.nightly<=q.maxNightly));
      if(!hotel)continue;
      commutes=call('maps.routes',{origin:hotel.address,areas:order,mode:'transit'},
        q=>q.areas.map(area=>routeData[q.origin][['central','green','arts'].indexOf(area)]));
      const fits=commutes.every(t=>t<=prefs.maxCommute);
      candidates.push({hotel,commutes,fits});
      if(fits)break;
    }
    const legs={central:15,green:10,arts:12};
    const itinerary=call('local.itinerary',{areas:order,hotel:hotel.hotel,commutes,budget:brief.budget,nights:brief.nights},q=>{
      const days=q.areas.map((area,i)=>({area,stops:areas[area],toFirst:q.commutes[i],between:legs[area]}));
      const costs={lodging:q.nights*hotel.nightly,localTransit:90,activities:110,meals:200};
      const total=Object.values(costs).reduce((sum,v)=>sum+v,0);
      return {days,hotel:hotel.hotel,costs,total,budget:q.budget,withinBudget:total<=q.budget,
        rainAlternative:['exhibition','craft']};
    });
    return {brief,prefs,areas,skies,candidates,itinerary,calls};
  }
  (window.SSAnimData||={}).trip={run};
})();
