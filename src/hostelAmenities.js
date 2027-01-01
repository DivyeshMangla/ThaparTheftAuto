// A small shared set of mess and exercise equipment for the two buildings.
// emit(x,y,z,width,height,depth,colour,shape), in metres, with y at the centre.
const steel=0x9da6a9, rubber=0x222831, red=0xb34734, cream=0xf5efe0;
export function tableSetting(emit,x,y,z,w,seed){
  const diners=w>2?4:2;
  for(let j=0;j<diners;j++){
    const u=x+w*((j+.5)/diners-.5),v=z+(j%2?.173:-.173);
    if((seed+j)%4===1)continue;
    emit(u,y+.021,v,.316,.034,.232,steel);
    emit(u,y+.042,v,.172,.018,.172,cream,1);
    emit(u-.104,y+.06,v-.049,.079,.067,.079,0xd7dbdb,1);
    emit(u-.104,y+.095,v-.049,.067,.006,.067,0xa85d23,1);
    emit(u+.119,y+.043,v,.015,.014,.152,0x667375);
    emit(u+.119,y+.044,v+.068,.033,.015,.043,steel,1);
    emit(u+.23,y+.071,v,.075,.14,.075,steel,1);
    emit(u+.23,y+.143,v,.064,.006,.064,0x475665,1);
  }
  emit(x,y+.064,z,.159,.126,.086,0x654b3f);
  emit(x,y+.146,z,.128,.051,.014,cream);
  for(const a of [-1,1]){
    emit(x+a*.127,y+.053,z,.058,.1,.058,cream,1);
    emit(x+a*.127,y+.112,z,.059,.022,.059,a===1?red:steel,1);
  }
}
export function weights(emit,x,z){
  for(const a of [-1,1]){
    emit(x+1.31*a,.506,z,.073,.973,.43,steel);
    emit(x+1.31*a,.051,z,.154,.09,.81,rubber);
  }
  for(let j=0;j<3;j++){
    const y=.23+j*.326;
    emit(x,y,z,2.72,.051,.375,0x515b65);
    for(let i=0;i<6;i++){
      const u=x+(i-2.5)*.417,r=.207-j*.037;
      emit(u,y+r/2+.029,z,.344,.039,.039,steel);
      for(const a of [-1,1]){
        emit(u+a*.123,y+r/2+.029,z,.098,r,r,rubber,4);
        emit(u+a*.174,y+r/2+.029,z,.012,r*.57,r*.57,j===0?red:steel,4);
      }
    }
  }
  for(let i=0;i<3;i++){
    const u=x+(i-1)*1.4;
    emit(u,.036,z-2,.92,.038,2.13,0x374b5c);
    for(const a of [-1,1]){
      emit(u+a*.401,.057,z-2,.014,.005,2.04,cream);
      emit(u,.143,z-2+a*.681,.51,.069,.076,steel);
      emit(u,.334,z-2+a*.681,.077,.35,.076,steel);
    }
    emit(u,.538,z-2,.354,.125,1.54,rubber);
    emit(u,.603,z-1.45,.351,.017,.06,red);
  }
}
