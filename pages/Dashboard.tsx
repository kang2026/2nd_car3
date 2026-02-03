
import React, { useState, useEffect, useRef } from 'react';
import { AreaChart, Area, ResponsiveContainer } from 'recharts';
import { GoogleGenAI } from "@google/genai";
import { CarInfo, ConsumableStatus } from '../types';

const CAR_DATABASE: Record<string, Record<string, { img: string, sub: string }>> = {
  "현대": {
    "아이오닉 6": { img: "https://images.unsplash.com/photo-1663243285942-da3075253018?auto=format&fit=crop&q=80&w=1200", sub: "프레스티지 롱레인지 • AWD" },
    "아이오닉 5": { img: "https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?auto=format&fit=crop&q=80&w=1200", sub: "익스클루시브 롱레인지" },
    "디 올 뉴 그랜저": { img: "https://images.unsplash.com/photo-1707147714013-080be86a0767?auto=format&fit=crop&q=80&w=1200", sub: "캘리그래피 3.5 가솔린" },
    "캐스퍼": { img: "https://images.unsplash.com/photo-1633446841235-9856f709bc8f?auto=format&fit=crop&q=80&w=1200", sub: "인스퍼레이션 액티브" },
    "아반떼": { img: "https://images.unsplash.com/photo-1623660053917-a3848f38a539?auto=format&fit=crop&q=80&w=1200", sub: "N Line 인스퍼레이션" }
  },
  "기아": {
    "EV6": { img: "https://images.unsplash.com/photo-1634568019323-8356a1b02b55?auto=format&fit=crop&q=80&w=1200", sub: "GT-Line 어스 롱레인지" },
    "EV9": { img: "https://images.unsplash.com/photo-1691062060867-27958b97d287?auto=format&fit=crop&q=80&w=1200", sub: "GT-Line 4WD" },
    "더 뉴 쏘렌토": { img: "https://images.unsplash.com/photo-1606148301666-4beee08fcc2a?auto=format&fit=crop&q=80&w=1200", sub: "시그니처 하이브리드" }
  },
  "Tesla": {
    "Model 3": { img: "https://images.unsplash.com/photo-1560958089-b8a1929cea89?auto=format&fit=crop&q=80&w=1200", sub: "Long Range AWD" },
    "Model Y": { img: "https://images.unsplash.com/photo-1619767886558-efdc259cde1a?auto=format&fit=crop&q=80&w=1200", sub: "Performance AWD" }
  }
};

const INITIAL_CAR: CarInfo = {
  brand: "현대",
  model: "아이오닉 6",
  subModel: "프레스티지 롱레인지 • AWD",
  imageUrl: "https://images.unsplash.com/photo-1663243285942-da3075253018?auto=format&fit=crop&q=80&w=1200",
  mileage: 15200,
  plateNumber: "123가 4567",
  deliveryDate: "2023-05-12",
  status: "최상",
  consumables: {
    engineOil: { lastChangedDate: "2024-01-10", lastChangedMileage: 10000, intervalMileage: 10000, intervalMonths: 12 },
    acFilter: { lastChangedDate: "2024-03-05", lastChangedMileage: 14000, intervalMileage: 15000, intervalMonths: 12 },
    tires: { lastChangedDate: "2023-05-12", lastChangedMileage: 0, intervalMileage: 40000, intervalMonths: 48 },
    brakePads: { lastChangedDate: "2023-05-12", lastChangedMileage: 0, intervalMileage: 30000, intervalMonths: 36 },
  }
};

const Dashboard: React.FC = () => {
  const [cars, setCars] = useState<CarInfo[]>([INITIAL_CAR]);
  const [selectedCarIndex, setSelectedCarIndex] = useState(0);
  const [isSelectorOpen, setIsSelectorOpen] = useState(false);
  const [isSpecsModalOpen, setIsSpecsModalOpen] = useState(false);
  const [editingField, setEditingField] = useState<string | null>(null);
  const [washDate, setWashDate] = useState("2024-05-16");
  const [isWashPickerOpen, setIsWashPickerOpen] = useState(false);
  const [naverPrice, setNaverPrice] = useState("5,200");
  const [isUpdatingPrice, setIsUpdatingPrice] = useState(false);
  const [editingConsumable, setEditingConsumable] = useState<keyof CarInfo['consumables'] | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (selectedCarIndex >= cars.length) setSelectedCarIndex(0);
  }, [cars.length]);

  const car = cars[selectedCarIndex] || INITIAL_CAR;

  const updateCar = (updated: Partial<CarInfo>) => {
    const newCars = [...cars];
    newCars[selectedCarIndex] = { ...newCars[selectedCarIndex], ...updated };
    setCars(newCars);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      updateCar({ imageUrl: url });
    }
  };

  const calculateNextMaintenance = (item: ConsumableStatus) => {
    const dateObj = new Date(item.lastChangedDate);
    dateObj.setMonth(dateObj.getMonth() + item.intervalMonths);
    return { dateLimit: dateObj.toISOString().split('T')[0], mileageLimit: item.lastChangedMileage + item.intervalMileage };
  };

  const fetchNaverPrice = async () => {
    setIsUpdatingPrice(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `${car.brand} ${car.model} 중고차 시세(숫자만)`,
        config: { tools: [{ googleSearch: {} }] }
      });
      const priceText = response.text?.replace(/[^0-9]/g, '').slice(0, 4);
      if (priceText) setNaverPrice(parseInt(priceText).toLocaleString());
    } catch(e) { console.error(e) } finally { setIsUpdatingPrice(false); }
  };

  const handleCarSelect = (brand: string, model: string) => {
    const dbEntry = CAR_DATABASE[brand]?.[model] || { img: INITIAL_CAR.imageUrl, sub: "프리미엄 트림" };
    const newCar: CarInfo = { ...INITIAL_CAR, brand, model, subModel: dbEntry.sub, imageUrl: dbEntry.img, mileage: 0, plateNumber: "신규 등록", deliveryDate: new Date().toISOString().split('T')[0] };
    const newList = [...cars, newCar];
    setCars(newList);
    setSelectedCarIndex(newList.length - 1);
    setIsSelectorOpen(false);
  };

  const handleDeleteCar = (index: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (cars.length <= 1) return alert("최소 한 대의 차량은 유지해야 합니다.");
    const newCars = cars.filter((_, i) => i !== index);
    setCars(newCars);
    if (selectedCarIndex === index) setSelectedCarIndex(0);
  };

  return (
    <div className="p-5 md:p-10 flex flex-col gap-6 md:gap-8 animate-in fade-in duration-500 max-w-full pb-10 relative font-display min-h-full">
      <header className="flex flex-wrap justify-between items-center gap-4 z-10">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-3">
            <h1 className="text-white text-2xl md:text-4xl font-black tracking-tight leading-none">내 차고</h1>
            <button 
              onClick={() => setIsSelectorOpen(true)}
              className="flex items-center gap-1.5 bg-primary/10 border border-primary/20 px-2.5 py-1 rounded-full shadow-sm hover:brightness-110 transition-all"
            >
              <span className="material-symbols-outlined text-primary text-[14px]">garage</span>
              <span className="text-primary text-[10px] font-black uppercase tracking-tight">{cars.length}대</span>
            </button>
          </div>
        </div>
        <button 
          onClick={() => setIsSelectorOpen(true)}
          className="flex items-center justify-center px-5 h-9 md:h-11 rounded-full bg-primary text-black font-black hover:scale-105 transition-all shadow-glow text-[12px] md:text-sm"
        >
          <span className="material-symbols-outlined text-base mr-1.5">add</span>
          차량 추가
        </button>
      </header>

      {/* Main Car Card */}
      <section className="bg-surface-dark rounded-[1.8rem] md:rounded-[2.5rem] overflow-hidden border border-white/5 shadow-2xl flex flex-col min-h-fit relative group/card">
        <div 
          key={`${selectedCarIndex}-${car.imageUrl}`} 
          className="w-full aspect-[4/3] md:aspect-video relative bg-[#0F1419] overflow-hidden"
        >
          <img 
            src={car.imageUrl} 
            alt={car.model}
            className="w-full h-full object-cover transition-transform duration-1000"
            onError={(e) => (e.currentTarget.src = "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&q=80&w=1200")}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent"></div>
          
          <div className="absolute top-4 left-4 flex gap-2 z-20">
            <div className="px-3 py-1 rounded-full bg-black/60 backdrop-blur-xl border border-white/10 text-white text-[9px] font-bold tracking-tight">
              {car.brand} • {car.status}
            </div>
          </div>

          {/* Photo Upload Overlay */}
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover/card:opacity-100 transition-opacity bg-black/40 backdrop-blur-[2px] z-30">
            <div className="flex gap-4">
              <button 
                onClick={() => setIsSelectorOpen(true)}
                className="bg-white/10 border border-white/20 px-5 py-3 rounded-2xl flex items-center gap-2 text-white hover:bg-white/20 transition-all"
              >
                <span className="material-symbols-outlined text-primary text-lg">cached</span>
                <span className="font-bold text-[12px] md:text-sm">차량 변경</span>
              </button>
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="bg-primary/20 border border-primary/40 px-5 py-3 rounded-2xl flex items-center gap-2 text-primary hover:bg-primary hover:text-black transition-all"
              >
                <span className="material-symbols-outlined text-lg">add_a_photo</span>
                <span className="font-bold text-[12px] md:text-sm">내 사진 등록</span>
              </button>
            </div>
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/*"
              onChange={handlePhotoUpload}
            />
          </div>
        </div>
        
        <div className="p-6 md:p-8 flex flex-col justify-between gap-6 md:gap-8 bg-gradient-to-b from-[#151E25] to-[#0E151A]">
          <div className="flex flex-col gap-1.5 md:gap-2">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl md:text-3xl font-black text-white tracking-tighter">{car.model}</h2>
              <span className="px-2.5 py-1 rounded-lg bg-primary/10 text-primary text-[9px] md:text-[10px] font-black uppercase tracking-widest border border-primary/20">Active</span>
            </div>
            <p className="text-text-secondary text-[12px] md:text-sm font-medium opacity-70 truncate">{car.subModel}</p>
          </div>
          
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-6 md:gap-6 border-t border-white/5 pt-6 md:pt-8">
            <EditableStat label="주행거리" value={car.mileage.toLocaleString()} unit="km" isEditing={editingField === 'mileage'} onEdit={() => setEditingField('mileage')} onSave={(v) => { updateCar({ mileage: parseInt(v.replace(/,/g,'')) || 0 }); setEditingField(null); }} type="number" />
            <EditableStat label="차량번호" value={car.plateNumber} isEditing={editingField === 'plate'} onEdit={() => setEditingField('plate')} onSave={(v) => { updateCar({ plateNumber: v }); setEditingField(null); }} />
            <EditableStat label="출고일" value={car.deliveryDate} isEditing={editingField === 'delivery'} onEdit={() => setEditingField('delivery')} onSave={(v) => { updateCar({ deliveryDate: v }); setEditingField(null); }} type="date" />
            <EditableStat label="상태" value={car.status} isEditing={editingField === 'status'} onEdit={() => setEditingField('status')} onSave={(v) => { updateCar({ status: v as any }); setEditingField(null); }} options={['최상', '양호', '보통', '점검필요']} />
          </div>
        </div>
      </section>

      {/* Grid items */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5 md:gap-6">
        <div className="xl:col-span-7 bg-surface-dark rounded-[1.8rem] md:rounded-[2rem] p-6 md:p-8 border border-white/5 flex flex-col gap-6">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-primary/10 text-primary">
              <span className="material-symbols-outlined text-[18px] md:text-[20px]">oil_barrel</span>
            </div>
            <h3 className="text-lg md:text-xl font-black text-white tracking-tight">소모품 현황</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {(Object.keys(car.consumables) as Array<keyof typeof car.consumables>).map((key) => {
              const names = { engineOil: '엔진오일', acFilter: '에어컨 필터', tires: '타이어', brakePads: '브레이크 패드' };
              const icons = { engineOil: 'oil_barrel', acFilter: 'air', tires: 'adjust', brakePads: 'disc_full' };
              return <ConsumableItem key={key} name={names[key]} status={car.consumables[key]} currentMileage={car.mileage} icon={icons[key]} next={calculateNextMaintenance(car.consumables[key])} onEdit={() => { setEditingConsumable(key); setIsSpecsModalOpen(true); }} />
            })}
          </div>
        </div>

        <div className="xl:col-span-5 flex flex-col gap-5 md:gap-6">
          <div className="bg-surface-dark rounded-[1.8rem] md:rounded-[2rem] p-6 md:p-8 border border-white/5 flex flex-col gap-4 md:gap-5">
             <div className="flex justify-between items-center">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400">
                    <span className="material-symbols-outlined text-[18px] md:text-xl">local_car_wash</span>
                  </div>
                  <span className="text-sm md:text-md font-black text-white">최근 세차일</span>
                </div>
                <button onClick={() => setIsWashPickerOpen(!isWashPickerOpen)} className={`w-8 h-8 rounded-lg transition-all flex items-center justify-center ${isWashPickerOpen ? 'bg-primary text-black' : 'bg-white/5 text-text-secondary hover:text-primary'}`}>
                  <span className="material-symbols-outlined text-[16px] md:text-[18px]">{isWashPickerOpen ? 'close' : 'calendar_today'}</span>
                </button>
             </div>
             {isWashPickerOpen ? (
                <div className="bg-black/20 p-4 rounded-2xl border border-white/5">
                   <div className="grid grid-cols-7 gap-1 text-center mb-2">
                     {['일','월','화','수','목','금','토'].map(d => <span key={d} className="text-[8px] md:text-[9px] text-slate-600 font-black">{d}</span>)}
                   </div>
                   <div className="grid grid-cols-7 gap-1">
                     {Array.from({ length: 31 }, (_, i) => i + 1).map(d => {
                       const fullDate = `2024-05-${d.toString().padStart(2, '0')}`;
                       return <button key={d} onClick={() => { setWashDate(fullDate); setIsWashPickerOpen(false); }} className={`w-full aspect-square text-[9px] md:text-[10px] rounded-lg flex items-center justify-center transition-all ${washDate === fullDate ? 'bg-primary text-black font-black' : 'text-slate-400 hover:bg-white/5'}`}>{d}</button>
                     })}
                   </div>
                </div>
             ) : (
                <div className="p-4 md:p-5 bg-white/5 rounded-2xl border border-white/5 cursor-pointer group" onClick={() => setIsWashPickerOpen(true)}>
                   <p className="text-xl md:text-2xl font-black text-white group-hover:text-primary transition-colors tracking-tight">{washDate.replace(/-/g, '. ')}</p>
                   <p className="text-[9px] md:text-[10px] font-bold text-text-secondary uppercase mt-1 opacity-60">Last wash 12 days ago</p>
                </div>
             )}
          </div>

          <div className="bg-surface-dark rounded-[1.8rem] md:rounded-[2rem] p-6 md:p-8 border border-white/5 flex flex-col gap-3 md:gap-4">
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-green-500/10 text-green-400">
                  <span className="material-symbols-outlined text-[18px] md:text-xl">payments</span>
                </div>
                <span className="text-sm md:text-md font-black text-white">중고 시세</span>
              </div>
              <button onClick={fetchNaverPrice} disabled={isUpdatingPrice} className="text-[8px] md:text-[9px] font-black text-white bg-[#03C75A] px-2.5 py-1.5 rounded-full hover:brightness-110 active:scale-95 transition-all">{isUpdatingPrice ? 'Updating...' : '시세 갱신'}</button>
            </div>
            <div className="flex items-baseline gap-1.5 md:gap-2">
              <p className="text-3xl md:text-4xl font-black text-white tracking-tighter">{naverPrice}</p>
              <span className="text-md md:text-lg font-black text-text-secondary opacity-40">만원</span>
            </div>
          </div>
        </div>
      </section>

      {/* Select Modal */}
      {isSelectorOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/95 backdrop-blur-sm" onClick={() => setIsSelectorOpen(false)}></div>
          <div className="bg-[#0B1116] border border-white/10 rounded-[2rem] w-full max-w-xl max-h-[85vh] overflow-hidden flex flex-col z-10 shadow-2xl animate-in slide-in-from-bottom-5">
            <div className="p-5 md:p-6 border-b border-white/5 flex justify-between items-center bg-white/5">
              <h3 className="text-xl md:text-2xl font-black text-white">내 차고 관리</h3>
              <button onClick={() => setIsSelectorOpen(false)} className="w-10 h-10 rounded-full hover:bg-white/10 flex items-center justify-center text-text-secondary"><span className="material-symbols-outlined">close</span></button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 md:p-8 flex flex-col gap-8 custom-scrollbar">
              <div className="flex flex-col gap-4">
                <h4 className="text-primary text-[9px] md:text-[10px] font-black uppercase tracking-widest px-1">등록 리스트 ({cars.length})</h4>
                <div className="flex flex-col gap-3">
                  {cars.map((c, idx) => (
                    <div key={idx} onClick={() => { setSelectedCarIndex(idx); setIsSelectorOpen(false); }} className={`flex items-center gap-4 p-4 rounded-[1.2rem] border transition-all cursor-pointer group ${selectedCarIndex === idx ? 'bg-primary border-primary text-black' : 'bg-white/5 border-white/5 text-white hover:border-white/20'}`}>
                      <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${selectedCarIndex === idx ? 'bg-black/10' : 'bg-black/20'}`}><span className="material-symbols-outlined">directions_car</span></div>
                      <div className="flex-1 truncate"><p className="font-bold text-sm md:text-md leading-none mb-1">{c.model}</p><p className={`text-[9px] md:text-[10px] font-bold ${selectedCarIndex === idx ? 'opacity-60' : 'text-text-secondary'}`}>{c.plateNumber}</p></div>
                      <button onClick={(e) => handleDeleteCar(idx, e)} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-red-500/10 hover:text-red-500 transition-all opacity-40 group-hover:opacity-100"><span className="material-symbols-outlined text-lg">delete</span></button>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex flex-col gap-6">
                <h4 className="text-text-secondary text-[9px] md:text-[10px] font-black uppercase tracking-widest px-1 border-t border-white/5 pt-6">브랜드별 추가</h4>
                {Object.entries(CAR_DATABASE).map(([brand, models]) => (
                  <div key={brand} className="flex flex-col gap-3">
                    <p className="text-white text-xs font-black flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-primary"></span>{brand}</p>
                    <div className="flex flex-wrap gap-2">
                      {Object.keys(models).map(m => (
                        <button key={m} onClick={() => handleCarSelect(brand, m)} className="px-4 py-2 rounded-xl bg-white/5 border border-white/5 text-[11px] text-text-secondary font-black hover:text-primary hover:border-primary/50 transition-all">{m}</button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Maintenance Modal */}
      {isSpecsModalOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/95 backdrop-blur-sm" onClick={() => setIsSpecsModalOpen(false)}></div>
          <div className="bg-surface-dark border border-white/10 rounded-[2rem] w-full max-w-xl max-h-[85vh] overflow-hidden flex flex-col z-10 shadow-2xl animate-in zoom-in-95">
            <div className="p-6 md:p-8 border-b border-white/5 flex justify-between items-center bg-white/5">
              <h3 className="text-xl md:text-2xl font-black text-white tracking-tight">소모품 기록 업데이트</h3>
              <button onClick={() => setIsSpecsModalOpen(false)} className="w-10 h-10 rounded-full hover:bg-white/10 flex items-center justify-center"><span className="material-symbols-outlined">close</span></button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 md:p-8 flex flex-col gap-5 md:gap-6 custom-scrollbar">
              {(Object.keys(car.consumables) as Array<keyof typeof car.consumables>).map((key) => {
                const names = { engineOil: '엔진오일', acFilter: '에어컨 필터', tires: '타이어', brakePads: '브레이크 패드' };
                const c = car.consumables[key];
                return (
                  <div key={key} className={`p-5 md:p-6 rounded-[1.5rem] border ${editingConsumable === key ? 'border-primary bg-primary/5' : 'border-white/5 bg-white/5'}`}>
                    <div className="flex justify-between items-center mb-4"><span className="text-md md:text-lg font-bold text-white">{names[key]}</span><span className="text-[9px] md:text-[10px] font-black text-primary bg-primary/10 px-3 py-1 rounded-full">{c.lastChangedMileage.toLocaleString()} km</span></div>
                    <div className="flex flex-col gap-3">
                      <div className="flex flex-col gap-1.5"><label className="text-[8px] md:text-[9px] font-bold text-text-secondary uppercase">교체일</label><input type="date" value={c.lastChangedDate} onChange={(e) => { const newCons = { ...car.consumables }; newCons[key].lastChangedDate = e.target.value; updateCar({ consumables: newCons }); }} className="bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-primary transition-all" /></div>
                      <div className="flex flex-col gap-1.5"><label className="text-[8px] md:text-[9px] font-bold text-text-secondary uppercase">주행거리</label><input type="number" value={c.lastChangedMileage} onChange={(e) => { const newCons = { ...car.consumables }; newCons[key].lastChangedMileage = parseInt(e.target.value) || 0; updateCar({ consumables: newCons }); }} className="bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-primary transition-all font-bold" /></div>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="p-6 md:p-8 border-t border-white/5 flex justify-end"><button onClick={() => setIsSpecsModalOpen(false)} className="px-10 py-3 bg-primary text-black font-black rounded-xl hover:scale-105 active:scale-95 transition-all shadow-glow text-sm">저장하기</button></div>
          </div>
        </div>
      )}
    </div>
  );
};

const EditableStat = ({ label, value, unit, isEditing, onEdit, onSave, options, type = 'text' }: any) => {
  const [val, setVal] = useState(value);
  return (
    <div className="flex flex-col gap-1 md:gap-1.5 group">
      <span className="text-[8px] md:text-[9px] text-primary uppercase tracking-widest font-black opacity-60">{label}</span>
      {isEditing ? (
        <div className="flex items-center gap-2">
          {options ? (
            <select autoFocus className="bg-background-dark border border-primary text-white text-[10px] md:text-xs rounded-lg px-2 py-1 outline-none" value={val} onChange={(e) => setVal(e.target.value)} onBlur={() => onSave(val)}>{options.map((o: string) => <option key={o} value={o}>{o}</option>)}</select>
          ) : (
            <input autoFocus type={type} className="bg-background-dark border border-primary text-white text-[10px] md:text-sm rounded-lg px-2 py-1 outline-none w-full font-bold" value={val} onChange={(e) => setVal(e.target.value)} onBlur={() => onSave(val)} onKeyDown={(e) => e.key === 'Enter' && onSave(val)} />
          )}
        </div>
      ) : (
        <div onClick={onEdit} className="text-white text-md md:text-xl font-black font-mono tracking-tight cursor-pointer hover:text-primary transition-colors flex items-center gap-1.5">
          <span className="truncate">{value}</span> {unit && <span className="text-[9px] font-bold text-text-secondary opacity-40">{unit}</span>}
          <span className="material-symbols-outlined text-[13px] md:text-[14px] text-primary/30 group-hover:text-primary transition-colors">edit</span>
        </div>
      )}
    </div>
  );
};

const ConsumableItem = ({ name, status, currentMileage, icon, next, onEdit }: any) => {
  const remainingMileage = next.mileageLimit - currentMileage;
  const isWarning = remainingMileage < 1000;
  const progress = Math.max(0, Math.min(100, (remainingMileage / status.intervalMileage) * 100));
  
  return (
    <div className="bg-white/5 border border-white/5 hover:border-primary/20 p-4 md:p-5 rounded-[1.2rem] flex flex-col gap-3 md:gap-4 cursor-pointer group transition-all" onClick={onEdit}>
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 md:p-2 rounded-lg bg-black/30 text-text-secondary group-hover:bg-primary group-hover:text-black transition-all shadow-sm">
            <span className="material-symbols-outlined text-[16px] md:text-[18px]">{icon}</span>
          </div>
          <span className="text-[12px] md:text-sm font-bold text-white tracking-tight">{name}</span>
        </div>
        <span className="material-symbols-outlined text-text-secondary text-[14px] md:text-[16px] opacity-30 group-hover:opacity-100 group-hover:text-primary transition-all">settings</span>
      </div>
      <div className="flex flex-col gap-1.5 md:gap-2">
        <div className="flex justify-between items-baseline">
          <div className="flex items-baseline gap-1">
            <span className={`text-xl md:text-2xl font-black ${isWarning ? 'text-orange-500 animate-pulse' : 'text-white'} tracking-tighter`}>{remainingMileage.toLocaleString()}</span>
            <span className="text-[8px] md:text-[9px] font-bold text-text-secondary opacity-40 uppercase">km Left</span>
          </div>
          <span className={`text-[8px] md:text-[9px] font-black px-1.5 py-0.5 rounded-md ${isWarning ? 'bg-orange-500/10 text-orange-500' : 'bg-primary/10 text-primary'}`}>{progress.toFixed(0)}%</span>
        </div>
        <div className="w-full bg-black/40 rounded-full h-1 md:h-1.5 overflow-hidden shadow-inner">
          <div className={`h-full rounded-full transition-all duration-1000 ease-out ${isWarning ? 'bg-gradient-to-r from-orange-600 to-red-500' : 'bg-primary'}`} style={{ width: `${progress}%` }}></div>
        </div>
        <div className="flex justify-between items-center text-[8px] md:text-[9px] text-text-secondary font-bold opacity-40 mt-0.5">
          <div className="flex items-center gap-1"><span className="material-symbols-outlined text-[10px] md:text-[12px]">event</span>{next.dateLimit}</div>
          <div className="flex items-center gap-1"><span className="material-symbols-outlined text-[10px] md:text-[12px]">route</span>{next.mileageLimit.toLocaleString()}km</div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
