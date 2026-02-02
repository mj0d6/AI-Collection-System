
import React, { useState, useEffect, useMemo } from 'react';
import { Customer, SUPERVISORS, User } from './types.ts';
import { SAMPLE_PORTFOLIO } from './data/samplePortfolio.ts';
import Dashboard from './components/Dashboard.tsx';
import CustomerTable from './components/CustomerTable.tsx';
import StatsCards from './components/StatsCards.tsx';
import Header from './components/Header.tsx';
import Sidebar from './components/Sidebar.tsx';
import AIPanel from './components/AIPanel.tsx';
import PortfolioSelector from './components/PortfolioSelector.tsx';
import LoginModal from './components/LoginModal.tsx';
import ImportModal from './components/ImportModal.tsx';
import MessageTemplateEditor from './components/MessageTemplateEditor.tsx';

type DrillLevel = 'executive' | 'supervisor' | 'collector';
type PortfolioMode = 'selection' | 'comprehensive' | 'by-employee';

const App: React.FC = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'customers' | 'reports'>('dashboard');
  const [portfolioMode, setPortfolioMode] = useState<PortfolioMode>('selection');
  
  const [drillLevel, setDrillLevel] = useState<DrillLevel>('executive');
  const [selectedSupervisor, setSelectedSupervisor] = useState<string | null>(null);
  const [selectedCollector, setSelectedCollector] = useState<string | null>(null);
  
  const [isAIPanelOpen, setIsAIPanelOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // New states for modals and user auth
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [messageTemplate, setMessageTemplate] = useState<string>(
    "عزيزي {customerName}، نود تذكيرك بمديونيتكم المستحقة على منتج {product} بمبلغ {amount} ريال. نرجو التواصل للسداد."
  );

  useEffect(() => {
    const savedData = localStorage.getItem('SMART_COLLECTOR_V5');
    if (savedData) {
      setCustomers(JSON.parse(savedData));
    } else {
      const enriched = SAMPLE_PORTFOLIO.map((c, idx) => ({
        ...c,
        supervisorName: SUPERVISORS[idx % SUPERVISORS.length],
        paymentAmount: Math.random() > 0.5 ? Math.floor(Math.random() * 5000) : 0,
        hasLegalCase: Math.random() > 0.8 ? 'Yes' : 'No' as 'Yes'|'No'
      }));
      setCustomers(enriched as Customer[]);
    }

    // Check for saved user
    const savedUser = localStorage.getItem('SC_USER');
    if (savedUser) setCurrentUser(JSON.parse(savedUser));
  }, []);

  const filtered = useMemo(() => {
    let result = customers;
    
    if (activeTab === 'customers' && portfolioMode === 'by-employee' && !selectedCollector) {
      return [];
    }

    if (selectedSupervisor) result = result.filter(c => c.supervisorName === selectedSupervisor);
    if (selectedCollector) result = result.filter(c => c.collectorName === selectedCollector);
    
    if (searchTerm) {
      const s = searchTerm.toLowerCase();
      result = result.filter(c => c.name.includes(s) || c.accountNumber.includes(s));
    }
    return result;
  }, [customers, selectedSupervisor, selectedCollector, searchTerm, activeTab, portfolioMode]);

  const handleUpdateField = (id: string, field: keyof Customer, value: any) => {
    const updated = customers.map(c => c.id === id ? { ...c, [field]: value } : c);
    setCustomers(updated);
    localStorage.setItem('SMART_COLLECTOR_V5', JSON.stringify(updated));
  };

  const resetDrill = () => {
    setDrillLevel('executive');
    setSelectedSupervisor(null);
    setSelectedCollector(null);
    setPortfolioMode('selection');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('SC_USER');
    resetDrill();
  };

  const handleImport = (newCustomers: Customer[]) => {
    setCustomers(newCustomers);
    localStorage.setItem('SMART_COLLECTOR_V5', JSON.stringify(newCustomers));
    setPortfolioMode('comprehensive');
    setActiveTab('customers');
  };

  const allCollectors = useMemo(() => {
    return Array.from(new Set(customers.map(c => c.collectorName))).filter(Boolean).sort();
  }, [customers]);

  return (
    <div className="flex h-screen bg-[#f8fafc] overflow-hidden font-['Inter']" dir="rtl">
      
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={(t) => { 
          setActiveTab(t); 
          setIsSidebarOpen(false);
          if (t === 'customers') setPortfolioMode('selection');
        }} 
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onReset={resetDrill}
      />

      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
          searchTerm={searchTerm} 
          setSearchTerm={setSearchTerm} 
          onMenuClick={() => setIsSidebarOpen(true)}
          currentUser={currentUser}
          onLogout={handleLogout}
          onLoginClick={() => setIsLoginModalOpen(true)}
          onImportClick={() => setIsImportModalOpen(true)}
          onTemplateClick={() => setIsTemplateModalOpen(true)}
        />

        <div className="flex-1 overflow-y-auto p-4 md:p-6 custom-scrollbar">
          <div className="max-w-6xl mx-auto space-y-6">
            
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <nav className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400">
                <button onClick={resetDrill} className="hover:text-teal-600 transition-colors">إدارة النظام</button>
                <span>/</span>
                <span className="text-slate-900">
                  {activeTab === 'dashboard' ? 'لوحة التحكم' : 'المحافظ والعملاء'}
                </span>
              </nav>

              {activeTab === 'customers' && portfolioMode !== 'selection' && (
                <button 
                  onClick={() => { setPortfolioMode('selection'); setSelectedCollector(null); }}
                  className="text-[10px] font-black text-teal-600 bg-teal-50 px-3 py-1.5 rounded-full hover:bg-teal-100 transition-all self-start"
                >
                  ↩ تغيير نوع العرض
                </button>
              )}
            </div>

            {activeTab === 'dashboard' ? (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                <StatsCards customers={filtered} level={drillLevel} />
                <Dashboard 
                  customers={filtered}
                  level={drillLevel}
                  onSelectSupervisor={(name) => { setSelectedSupervisor(name); setDrillLevel('supervisor'); }}
                  onSelectCollector={(name) => { setSelectedCollector(name); setDrillLevel('collector'); }}
                  onOpenAI={() => setIsAIPanelOpen(true)}
                />
              </div>
            ) : (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                {portfolioMode === 'selection' ? (
                  <PortfolioSelector 
                    collectors={allCollectors}
                    onSelectComprehensive={() => setPortfolioMode('comprehensive')}
                    onSelectCollector={(name) => {
                      setSelectedCollector(name);
                      setPortfolioMode('by-employee');
                    }}
                  />
                ) : (
                  <div className="bg-white rounded-[2rem] overflow-hidden shadow-xl border border-slate-100 h-[calc(100vh-220px)] md:h-[calc(100vh-200px)]">
                    <CustomerTable 
                      customers={filtered} 
                      onUpdateField={handleUpdateField} 
                      messageTemplate={messageTemplate} 
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <AIPanel isOpen={isAIPanelOpen} onClose={() => setIsAIPanelOpen(false)} customers={filtered} />

      {/* Modals Integration */}
      {isLoginModalOpen && (
        <LoginModal 
          onClose={() => setIsLoginModalOpen(false)} 
          onLoginSuccess={(user) => {
            setCurrentUser(user);
            localStorage.setItem('SC_USER', JSON.stringify(user));
            setIsLoginModalOpen(false);
          }}
        />
      )}

      {isImportModalOpen && (
        <ImportModal 
          isOpen={isImportModalOpen}
          onClose={() => setIsImportModalOpen(false)}
          onImport={handleImport}
        />
      )}

      {isTemplateModalOpen && (
        <MessageTemplateEditor 
          isOpen={isTemplateModalOpen}
          onClose={() => setIsTemplateModalOpen(false)}
          template={messageTemplate}
          onSave={(t) => setMessageTemplate(t)}
        />
      )}
    </div>
  );
};

export default App;
