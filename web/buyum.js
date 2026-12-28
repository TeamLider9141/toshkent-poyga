import * as T from 'three';
import { detallar } from './detal.js';

const steel=[0xd6d7d0,.78,.24,.14],rubber=[0x242934,.14,.56,.1],
  gun=[0x59606a,.7,.27,.10],brass=[0xe8a34c,.66,.25,.22],
  ivory=[0xfff3d3,.17,.28,.47],red=[0xf5341a,.08,.21,2.37],
  blue=[0x22679f,.42,.25,.28],copper=[0xd87836,.58,.27,.2],
  green=[0x4a815e,.23,.39,.18],wine=[0xbd372a,.4,.29,.27];

export function model(tur) {
  const {add,box,drum,ring,poly,hose,geometry}=detallar();
  const sides=[-1,1];
  switch(tur){
    case 'repair': {
      const shape=[[-.73,-.38],[-.63,-.48],[.63,-.48],[.73,-.38],[.73,.34],[.63,.44],[-.63,.44],[-.73,.34]];
      poly(shape,.53,0,rubber,.035);
      hose([[-.28,.44,0],[-.24,.64,0],[0,.66,0],[.24,.64,0],[.28,.44,0]],.055,rubber);
      for(const i of sides){
        poly(shape,.197,i*.183,green,.04);
        box(i*.49,.43,0,.16,.085,.57,steel);
        for(const j of sides){
          box(j*.49,.348,i*.328,.16,.17,.05,gun);
          box(j*.49,.35,i*.363,.102,.093,.024,steel);
          for(const x of [.425,.62]) box(j*x,-.079,i*.327,.038,.478,.038,[0x345d4a,.22,.6,.16]);
          drum(j*.529,-.329,i*.341,.026,.027,steel,.026,true);
          drum(j*.659,.297,i*.341,.026,.027,steel,.026,true);
          box(j*.53,-.419,i*.322,.27,.085,.058,rubber);
        }
        box(0,0,i*.333,.196,.66,.04,ivory);
        box(0,0,i*.335,.66,.196,.04,ivory);
      }
      break;
    }
    case 'nitro':
      drum(0,-.108,0,.392,1.06,blue);
      drum(0,.49,0,.196,.161,blue,.389);
      drum(0,.604,0,.145,.1,steel);
      drum(0,-.662,0,.389,.075,gun,.342);
      drum(0,.723,0,.092,.158,brass);
      box(.064,.75,0,.421,.105,.122,brass);
      drum(0,.838,0,.166,.053,wine);
      hose([[.231,.753,0],[.504,.59,0],[.535,.044,0],[.389,-.254,0]],.037,rubber);
      for(const i of sides){
        drum(0,-.106+i*.408,0,.407,.081,steel);
        drum(0,-.106+i*.331,0,.397,.032,rubber);
        box(i*.296,-.086,.265,.044,.484,.049,gun);
        for(const y of [.015,-.208]){
          box(i*.107,y,.391,.294,.094,.039,ivory,-i*.61);
        }
      }
      break;
    case 'shock': {
      for(const i of sides){
        const x=i*.424;
        drum(x,0,0,.112,1.32,steel);
        for(let j=-4;j<=4;j++) drum(x,.118*j,0,.183,.074,copper,.202);
        drum(x,.61,0,.143,.121,gun);
        add(new T.SphereGeometry(.129,16,10),x,.702,0,steel);
      }
      box(0,-.594,0,1.21,.215,.49,rubber);
      box(0,-.508,0,1.24,.062,.53,steel);
      const bolt=[[.017,.685],[.34,.685],[.049,.164],[.34,.164],[-.173,-.566],[-.053,-.063],[-.34,-.063]];
      poly(bolt.map(a=>a.map(v=>v*1.12)),.124,.213,gun,.031);
      poly(bolt,.058,.296,[0xb0a3fc,.34,.22,.93]);
      for(const i of sides){
        drum(i*.463,-.592,.254,.045,.036,steel,.045,true);
        hose([[i*.42,.671,.021],[i*.244,.84,.021],[i*.132,.53,.017],[0,.396,.045]],.028,brass);
      }
      break;
    }
    case 'shield': {
      const shield=[[0,.779],[.675,.524],[.58,-.214],[.42,-.468],[0,-.79],[-.42,-.468],[-.58,-.214],[-.675,.524]];
      poly(shield,.27,0,steel,.042);
      for(const i of sides){
        poly(shield.map(a=>a.map(v=>v*.87)),.048,i*.186,blue);
        box(i*.187,-.041,.236,.117,.665,.055,ivory,i*.46);
        drum(.47*i,.407,.24,.042,.031,steel,.042,true);
      }
      break;
    }
    case 'bolt':
      for(const i of [-1,0,1]){
        const x=i*.395,y=i===0?.085:-.078;
        drum(x,y-.12,0,.167,.864,brass);
        drum(x,y+.371,0,.119,.13,brass,.167);
        drum(x,y+.578,0,.028,.288,copper,.117);
        drum(x,y-.574,0,.18,.071,copper);
      }
      box(0,-.191,0,1.18,.247,.36,gun);
      box(0,-.191,.186,.716,.103,.025,ivory);
      break;
    case 'shunt':
      drum(0,0,0,.593,.49,gun,.441,true);
      ring(0,0,.251,.568,.105,rubber);
      ring(0,0,.308,.48,.044,steel);
      add(new T.SphereGeometry(.457,24,14).scale(1,1,.56),0,0,.25,[0x9a2648,.55,.14,.43]);
      ring(0,0,.491,.203,.029,ivory);
      drum(0,0,.508,.068,.042,red,.068,true);
      for(const i of sides) for(const j of [0,1]){
        box(j?0:i*.584,j?i*.584:0,.232,j?.16:.313,j?.313:.16,.319,gun);
        box(j?0:i*.38,j?i*.38:0,.486,j?.043:.26,j?.26:.043,.024,ivory);
      }
      break;
    case 'barge':
      drum(0,0,0,.637,.441,gun,.637,true);
      ring(0,0,.236,.626,.075,brass);
      for(let i=0;i<10;i++){
        const a=i*Math.PI/5;
        box(.393*Math.cos(a),.393*Math.sin(a),.268,.352,.112,.15,steel,a+.438);
      }
      drum(0,0,.31,.231,.21,rubber,.231,true);
      ring(0,0,.41,.188,.039,[0xffb63f,.21,.27,2]);
      break;
    case 'magnit':
      add(new T.TorusGeometry(.49,.185,8,24,Math.PI).rotateZ(Math.PI),0,-.074,0,wine);
      for(const side of sides){
        drum(side*.49,.152,0,.185,.46,wine);
        drum(side*.49,.471,0,.187,.19,steel);
        drum(side*.49,.36,0,.19,.044,gun);
      }
      break;
    case 'xavf':
    case 'mine':
      drum(0,0,0,.61,.333,wine,.78);
      drum(0,-.164,0,.792,.108,rubber);
      drum(0,.208,0,.401,.127,gun,.574);
      drum(0,.304,0,.256,.09,red);
      for(let i=0;i<10;i++){
        const a=i*Math.PI/5,x=Math.cos(a),z=Math.sin(a);
        drum(.631*x,.119,.631*z,.059,.232,steel,.103);
        drum(.712*x,-.02,.712*z,.058,.088,red);
      }
  }
  const g=geometry();
  if(tur==='mine') g.rotateX(.84);
  if(tur==='nitro') g.rotateZ(-.22);
  return g;
}
