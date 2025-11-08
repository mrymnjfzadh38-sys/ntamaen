
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { PlusCircleIcon, XCircleIcon, ChevronUpDownIcon, InformationCircleIcon } from '../components/Icons';
import { getWorkflows, getRequestTypes } from '../services/workflowService';
import { getBeneficiaries, getPettyCashHolders } from '../services/identityService';
import { getProjects } from '../services/projectService';
import { getFinancialResources } from '../services/financialResourceService';
import { getContractList } from '../services/contractService';
import { addRequest, resubmitRequest, getRequests } from '../services/requestService';
import { Workflow, Beneficiary, Project, FinancialResource, SystemUser, Contract, Page, Request, RequestDetails, InvoiceDetails, RequestType, PettyCashHolder, RequestStatus, CurrencyAmount } from '../types';


interface InvoiceItem {
  id: number;
  description: string;
  quantity: number;
  unitPrice: number;
  currency: 'rial' | 'usd' | 'eur';
}

interface Invoice {
  id: number;
  invoiceNumber: string;
  beneficiaryId: number | null;
  file: File | null;
  items: InvoiceItem[];
}
interface FormInvoiceItem {
    description: string;
    quantity: number;
    unitPrice: number;
    currency: 'rial' | 'usd' | 'eur';
}
interface FormInvoice {
    invoiceNumber: string;
    beneficiaryId: number | null;
    items: FormInvoiceItem[];
}


interface BeneficiaryComboboxState {
    searchTerm: string;
    isOpen: boolean;
}

interface NewRequestFormProps {
  setCurrentPage: (page: Page | 'DASHBOARD') => void;
  requestToEdit: RequestDetails | null;
  currentUser: SystemUser;
}


const NewRequestForm: React.FC<NewRequestFormProps> = ({ setCurrentPage, requestToEdit, currentUser }) => {
  const [invoices, setInvoices] = useState<Invoice[]>([
    { id: 1, invoiceNumber: '', beneficiaryId: null, file: null, items: [{ id: 1, description: '', quantity: 1, unitPrice: 0, currency: 'rial' }] },
  ]);
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [requestTypes, setRequestTypes] = useState<RequestType[]>([]);
  const [beneficiaries, setBeneficiaries] = useState<Beneficiary[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [financialResources, setFinancialResources] = useState<FinancialResource[]>([]);
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [pettyCashHolders, setPettyCashHolders] = useState<PettyCashHolder[]>([]);
  const [requests, setRequests] = useState<Request[]>([]);


  const [subject, setSubject] = useState('');
  const [selectedRequestTypeId, setSelectedRequestTypeId] = useState<string>('');
  
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [projectSearchTerm, setProjectSearchTerm] = useState('');
  const [isProjectDropdownOpen, setIsProjectDropdownOpen] = useState(false);
  const projectInputRef = useRef<HTMLDivElement>(null);
  
  const [beneficiaryComboboxState, setBeneficiaryComboboxState] = useState<Record<number, BeneficiaryComboboxState>>({});

  const [selectedContract, setSelectedContract] = useState<Contract | null>(null);
  const [contractSearchTerm, setContractSearchTerm] = useState('');
  const [isContractDropdownOpen, setIsContractDropdownOpen] = useState(false);
  const contractInputRef = useRef<HTMLDivElement>(null);
  
  // Petty Cash Funding State
  const [fundingAmount, setFundingAmount] = useState<number>(0);
  const [selectedPettyCashHolderId, setSelectedPettyCashHolderId] = useState<string>('');


  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
        try {
            const [workflowsData, beneficiariesData, projectsData, resourcesData, contractsData, requestTypesData, pettyCashHoldersData, requestsData] = await Promise.all([
                getWorkflows(),
                getBeneficiaries(),
                getProjects(),
                getFinancialResources(),
                getContractList(),
                getRequestTypes(),
                getPettyCashHolders(),
                getRequests(),
            ]);
            setWorkflows(workflowsData);
            setBeneficiaries(beneficiariesData);
            setProjects(projectsData);
            setFinancialResources(resourcesData);
            setContracts(contractsData);
            setRequestTypes(requestTypesData);
            setPettyCashHolders(pettyCashHoldersData);
            setRequests(requestsData);
            
            if (requestToEdit) {
                const reqType = requestTypesData.find(rt => rt.id === requestToEdit.requestTypeId);
                if (reqType) setSelectedRequestTypeId(reqType.id.toString());
                
                const project = projectsData.find(p => p.id === requestToEdit.projectId);
                if (project) {
                    setSelectedProject(project);
                    setProjectSearchTerm(project.name);
                }

                if (requestToEdit.contractId) {
                    const contract = contractsData.find(c => c.id === requestToEdit.contractId);
                    if (contract) {
                        setSelectedContract(contract);
                        setContractSearchTerm(`${contract.contractNumber} - ${contract.title}`);
                    }
                }
                
                const initialComboState: Record<number, BeneficiaryComboboxState> = {};
                const populatedInvoices = requestToEdit.invoices.map((inv: InvoiceDetails) => {
                    const beneficiary = beneficiariesData.find(b => b.id === inv.beneficiaryId);
                    initialComboState[inv.id] = { searchTerm: beneficiary?.fullName || '', isOpen: false };
                    return {
                        id: inv.id,
                        invoiceNumber: inv.invoiceNumber,
                        beneficiaryId: inv.beneficiaryId,
                        file: null,
                        items: inv.items.map(item => ({...item, currency: 'rial' as const})) // Assume Rial for existing data
                    };
                });
                setInvoices(populatedInvoices);
                setBeneficiaryComboboxState(initialComboState);

            } else {
                const initialComboState: Record<number, BeneficiaryComboboxState> = {};
                invoices.forEach(inv => {
                    initialComboState[inv.id] = { searchTerm: '', isOpen: false };
                });
                setBeneficiaryComboboxState(initialComboState);
            }
        } catch(e) {
            console.error("Failed to load form data", e);
        } finally {
            setLoading(false);
        }
    }
    fetchData();
  }, [requestToEdit]); 

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
        if (projectInputRef.current && !projectInputRef.current.contains(event.target as Node)) {
            setIsProjectDropdownOpen(false);
        }
        if (contractInputRef.current && !contractInputRef.current.contains(event.target as Node)) {
            setIsContractDropdownOpen(false);
        }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
        document.removeEventListener('mousedown', handleClickOutside);
    };
}, []);

    const groupedRequestTypes = useMemo(() => {
        const orderedCategories: { name: string; keywords: string[] }[] = [
            { name: 'فرایندهای قرارداد', keywords: ['قرارداد'] },
            { name: 'فرایندهای تامین و خرید', keywords: ['خرید', 'تامین'] },
            { name: 'فرایندهای تنخواه', keywords: ['تنخواه'] },
            { name: 'فرایندهای حقوق و مزایا', keywords: ['حقوق', 'مزایا'] },
        ];
        
        const groups: Record<string, RequestType[]> = {
            'فرایندهای قرارداد': [], 'فرایندهای تامین و خرید': [], 'فرایندهای تنخواه': [], 'فرایندهای حقوق و مزایا': [], 'سایر فرایندها': [],
        };
        const workflowMap = new Map<number, Workflow>(workflows.map(wf => [wf.id, wf]));

        for (const rt of requestTypes) {
            const workflow = workflowMap.get(rt.workflowId);
            
            let foundCategoryName: string | null = null;
            if (workflow) {
                const lowerWorkflowName = workflow.name.toLowerCase();
                const lowerRtTitle = rt.title.toLowerCase();

                for (const category of orderedCategories) {
                    if (category.keywords.some(term => lowerWorkflowName.includes(term.toLowerCase()) || lowerRtTitle.includes(term.toLowerCase()))) {
                        foundCategoryName = category.name;
                        break;
                    }
                }
            }

            if (foundCategoryName) {
                groups[foundCategoryName].push(rt);
            } else {
                groups['سایر فرایندها'].push(rt);
            }
        }
        
        return Object.fromEntries(
            Object.entries(groups).filter(([, typeList]) => typeList.length > 0)
        );
    }, [requestTypes, workflows]);
  
    const selectedRequestType = useMemo(() => requestTypes.find(rt => rt.id.toString() === selectedRequestTypeId), [requestTypes, selectedRequestTypeId]);
    const selectedWorkflow = useMemo(() => {
        if (!selectedRequestType) return null;
        return workflows.find(wf => wf.id === selectedRequestType.workflowId)
    }, [workflows, selectedRequestType]);

    const isPettyCashFunding = useMemo(() => selectedRequestType?.title.includes('تامین تنخواه'), [selectedRequestType]);
  
    const showContractField = useMemo(() => selectedWorkflow && selectedWorkflow.name.includes('قرارداد') && !isPettyCashFunding, [selectedWorkflow, isPettyCashFunding]);

  const filteredProjects = useMemo(() => {
    if (!currentUser) return [];

    return projects
      .filter(p => {
        // Filter by user permission first
        const isAdmin = currentUser.roleId === 4;
        const belongsToUnit = p.orgUnitId === currentUser.unitId;
        return isAdmin || belongsToUnit;
      })
      .filter(p => {
        // Then filter by search term
        if (!projectSearchTerm) return true;
        return p.name.toLowerCase().includes(projectSearchTerm.toLowerCase());
      });
  }, [projectSearchTerm, projects, currentUser]);
  
  const filteredContracts = useMemo(() => {
    if (!contractSearchTerm) return contracts;
    const lowercasedTerm = contractSearchTerm.toLowerCase();
    return contracts.filter(c => c.title.toLowerCase().includes(lowercasedTerm) || c.contractNumber.toLowerCase().includes(lowercasedTerm));
  }, [contractSearchTerm, contracts]);

  const filteredBeneficiaries = (invoiceId: number) => {
      const state = beneficiaryComboboxState[invoiceId];
      if (!state || !state.searchTerm) return beneficiaries;
      return beneficiaries.filter(b => b.fullName.toLowerCase().includes(state.searchTerm.toLowerCase()));
  }
  
    const availablePettyCashHolders = useMemo(() => {
        if (!currentUser) return [];
        if (currentUser.roleId === 4) {
            return pettyCashHolders;
        }
        return pettyCashHolders.filter(h => h.associatedCenterId === currentUser.unitId);
    }, [pettyCashHolders, currentUser]);
    
    const selectedHolderStatus = useMemo(() => {
        if (!selectedPettyCashHolderId) return null;
        const holder = pettyCashHolders.find(h => h.id.toString() === selectedPettyCashHolderId);
        if (!holder) return null;

        const usedAmount = requests
            .filter(r => 
                r.subject.includes('ارسال هزینه تنخواه') && r.applicant === holder.fullName &&
                (r.status === RequestStatus.InProgress || r.status === RequestStatus.Pending)
            )
            .reduce((sum, r) => sum + r.amount.rial, 0);
        
        const availableAmount = holder.pettyCashLimit - usedAmount;

        return {
            limit: holder.pettyCashLimit,
            used: usedAmount,
            available: availableAmount,
        };
    }, [selectedPettyCashHolderId, pettyCashHolders, requests]);


  const addInvoice = () => {
    const newId = Date.now();
    setInvoices([...invoices, { id: newId, invoiceNumber: '', beneficiaryId: null, file: null, items: [{ id: 1, description: '', quantity: 1, unitPrice: 0, currency: 'rial' }] },]);
    setBeneficiaryComboboxState(prev => ({...prev, [newId]: { searchTerm: '', isOpen: false }}));
  };

  const removeInvoice = (invoiceId: number) => {
    setInvoices(invoices.filter((invoice) => invoice.id !== invoiceId));
    setBeneficiaryComboboxState(prev => { const newState = {...prev}; delete newState[invoiceId]; return newState; });
  };
  
  const addInvoiceItem = (invoiceId: number) => {
    setInvoices(invoices.map(invoice => invoice.id === invoiceId ? { ...invoice, items: [...invoice.items, { id: Date.now(), description: '', quantity: 1, unitPrice: 0, currency: 'rial' }] } : invoice));
  };
  
  const removeInvoiceItem = (invoiceId: number, itemId: number) => {
    setInvoices(invoices.map(invoice => invoice.id === invoiceId ? { ...invoice, items: invoice.items.filter(item => item.id !== itemId) } : invoice));
  };

  const handleInvoiceChange = (invoiceId: number, field: 'invoiceNumber', value: string) => {
    setInvoices(invoices.map(invoice => invoice.id === invoiceId ? { ...invoice, [field]: value } : invoice));
  };

  const handleItemChange = (invoiceId: number, itemId: number, field: 'description' | 'quantity' | 'unitPrice' | 'currency', value: string | number) => {
      setInvoices(invoices.map(invoice => invoice.id === invoiceId ? { ...invoice, items: invoice.items.map(item => item.id === itemId ? { ...item, [field]: value } : item) } : invoice));
  };

  const calculateItemTotal = (item: InvoiceItem) => (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0);
  
  const totalAmount = useMemo((): CurrencyAmount => {
    const totals: CurrencyAmount = { rial: 0, usd: 0, eur: 0 };
    if (isPettyCashFunding) {
        totals.rial = fundingAmount;
        return totals;
    }
    invoices.forEach(invoice => {
        invoice.items.forEach(item => {
            const itemTotal = calculateItemTotal(item);
            totals[item.currency] += itemTotal;
        });
    });
    return totals;
  }, [invoices, isPettyCashFunding, fundingAmount]);


  const handleProjectSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setProjectSearchTerm(e.target.value);
    setSelectedProject(null);
    setIsProjectDropdownOpen(true);
  };

  const handleSelectProject = (project: Project) => {
      setSelectedProject(project);
      setProjectSearchTerm(project.name);
      setIsProjectDropdownOpen(false);
  };
  
  const handleBeneficiarySearchChange = (invoiceId: number, term: string) => {
      setBeneficiaryComboboxState(prev => ({ ...prev, [invoiceId]: { ...prev[invoiceId], searchTerm: term, isOpen: true }}));
      setInvoices(prev => prev.map(inv => inv.id === invoiceId ? { ...inv, beneficiaryId: null } : inv));
  };
  
  const handleSelectBeneficiary = (invoiceId: number, beneficiary: Beneficiary) => {
      setInvoices(prev => prev.map(inv => inv.id === invoiceId ? { ...inv, beneficiaryId: beneficiary.id } : inv));
      setBeneficiaryComboboxState(prev => ({ ...prev, [invoiceId]: { searchTerm: beneficiary.fullName, isOpen: false }}));
  };
  
  const toggleBeneficiaryDropdown = (invoiceId: number) => {
      setBeneficiaryComboboxState(prev => ({ ...prev, [invoiceId]: { ...prev[invoiceId], isOpen: !prev[invoiceId].isOpen } }));
  }

  const handleContractSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setContractSearchTerm(e.target.value);
    setSelectedContract(null);
    setIsContractDropdownOpen(true);
  };

  const handleSelectContract = (contract: Contract) => {
      setSelectedContract(contract);
      setContractSearchTerm(`${contract.contractNumber} - ${contract.title}`);
      setIsContractDropdownOpen(false);
  };

  const handleSubmit = async () => {
    if (!selectedRequestType || !selectedWorkflow) { alert('لطفا نوع درخواست را انتخاب کنید.'); return; }
    if (!selectedProject) { alert('لطفا پروژه مرتبط را انتخاب کنید.'); return; }
    if (isOverBudget) { alert('مبلغ درخواست از بودجه پروژه بیشتر است. امکان ثبت وجود ندارد.'); return; }
    
    let invoicesData: FormInvoice[] = [];
    let requestSubject = selectedRequestType.title;
    const finalAmount = totalAmount.rial + totalAmount.usd + totalAmount.eur;
    
    if (isPettyCashFunding) {
        if (!selectedPettyCashHolderId) { alert('لطفا تنخواه بگیر را انتخاب کنید.'); return; }
        if (fundingAmount <= 0) { alert('مبلغ درخواستی باید بیشتر از صفر باشد.'); return; }
        if (selectedHolderStatus && fundingAmount > selectedHolderStatus.available) { alert('مبلغ درخواستی از سقف مجاز تنخواه بگیر بیشتر است.'); return; }
        const holder = pettyCashHolders.find(h => h.id.toString() === selectedPettyCashHolderId);
        requestSubject = `${selectedRequestType.title} برای ${holder?.fullName}`;
    } else {
        if (invoices.some(inv => !inv.beneficiaryId)) { alert('لطفا ذی‌نفع را برای تمام فاکتورها مشخص کنید.'); return; }
        if (finalAmount <= 0) { alert('مبلغ کل درخواست باید بیشتر از صفر باشد.'); return; }
        invoicesData = invoices.map(inv => ({
            invoiceNumber: inv.invoiceNumber,
            beneficiaryId: inv.beneficiaryId,
            items: inv.items.map(item => ({ 
                description: item.description, 
                quantity: Number(item.quantity) || 0, 
                unitPrice: Number(item.unitPrice) || 0,
                currency: item.currency,
            }))
        }));
    }

    setIsSubmitting(true);
    try {
        if (requestToEdit) {
            const updatedRequestData: RequestDetails = { ...requestToEdit, subject: requestSubject, amount: totalAmount, projectId: selectedProject?.id, contractId: selectedContract?.id, };
            await resubmitRequest(updatedRequestData, invoicesData);
            alert('درخواست شما با موفقیت ویرایش و مجددا ارسال شد.');
        } else {
            const newRequestData: Omit<Request, 'id' | 'status' | 'date' | 'lastModified'> = {
                subject: requestSubject,
                applicant: currentUser?.fullName || 'کاربر ناشناس',
                amount: totalAmount,
                deadline: null, 
                projectId: selectedProject.id,
                contractId: selectedContract?.id,
                originalApplicantId: currentUser!.id,
                currentStepOwnerId: currentUser!.id,
                requestTypeId: selectedRequestType.id,
                workflowId: selectedWorkflow.id,
            };
            await addRequest(newRequestData, invoicesData);
            alert('درخواست شما با موفقیت ثبت شد.');
        }
        setCurrentPage('DASHBOARD');
    } catch (error) {
        console.error("Failed to submit request", error);
        alert('خطا در ثبت درخواست.');
    } finally {
        setIsSubmitting(false);
    }
};

  const projectRemainingBudget = useMemo(() => {
    if (!selectedProject) return { rial: 0, usd: 0, eur: 0 };
    return {
        rial: selectedProject.budget.rial - selectedProject.spentAmount.rial,
        usd: selectedProject.budget.usd - selectedProject.spentAmount.eur,
        eur: selectedProject.budget.eur - selectedProject.spentAmount.eur,
    };
  }, [selectedProject]);

  const selectedFinancialResourceName = useMemo(() => {
    if (!selectedProject) return '-- ابتدا پروژه را انتخاب کنید --';
    const resource = financialResources.find(fr => fr.id === selectedProject.financialResourceId);
    return resource ? resource.name : 'منبع نامشخص';
  }, [selectedProject, financialResources]);

  const isOverBudget = selectedProject ? totalAmount.rial > projectRemainingBudget.rial : false;

  const renderCurrency = (amount: number, currency: string) => {
      const color = amount >= 0 ? 'text-green-600' : 'text-red-600';
      return <p className={`font-bold text-lg ${color}`}>{amount.toLocaleString()} <span className="text-sm font-normal">{currency}</span></p>
  }
  
    let isFormValid = !!selectedProject && !isOverBudget;
    const finalAmount = totalAmount.rial + totalAmount.usd + totalAmount.eur;

    if (isPettyCashFunding) {
        isFormValid = isFormValid && !!selectedPettyCashHolderId && fundingAmount > 0 && (!selectedHolderStatus || fundingAmount <= selectedHolderStatus.available);
    } else {
        isFormValid = isFormValid && finalAmount > 0 && invoices.every(i => i.beneficiaryId);
    }

  if(loading) {
      return <div className="text-center p-10">در حال بارگذاری فرم...</div>;
  }

  return (
    <div className="bg-white p-8 rounded-lg shadow-lg max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold mb-6 text-gray-800">
        {requestToEdit ? `ویرایش درخواست #${requestToEdit.id}` : 'ثبت درخواست جدید'}
      </h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">نوع درخواست</label>
          <select 
            value={selectedRequestTypeId}
            onChange={(e) => setSelectedRequestTypeId(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500 bg-white"
          >
            <option value="">-- انتخاب کنید --</option>
            {Object.entries(groupedRequestTypes).map(([categoryName, typeList]) => (
                <optgroup label={categoryName} key={categoryName}>
                    {(typeList as RequestType[]).map(rt => (
                        <option key={rt.id} value={rt.id}>{rt.title}</option>
                    ))}
                </optgroup>
            ))}
          </select>
        </div>
        
        {showContractField && (
            <div className="relative" ref={contractInputRef}>
                <label className="block text-sm font-medium text-gray-700 mb-1">قرارداد مرتبط</label>
                <div className="relative">
                    <input type="text" placeholder="جستجو شماره یا عنوان قرارداد..." value={contractSearchTerm} onChange={handleContractSearchChange} onFocus={() => setIsContractDropdownOpen(true)} className="w-full p-2 pl-10 border border-gray-300 rounded-md" autoComplete="off"/>
                    <button type="button" className="absolute inset-y-0 left-0 flex items-center px-2 text-gray-500" onClick={() => setIsContractDropdownOpen(!isContractDropdownOpen)}><ChevronUpDownIcon /></button>
                </div>
                {isContractDropdownOpen && (
                    <ul className="absolute z-10 w-full bg-white border border-gray-300 rounded-md mt-1 max-h-40 overflow-y-auto shadow-lg">
                        {filteredContracts.length > 0 ? (filteredContracts.map(contract => (<li key={contract.id} className="p-2 cursor-pointer hover:bg-gray-100" onClick={() => handleSelectContract(contract)}>{contract.contractNumber} - {contract.title}</li>))) : (<li className="p-2 text-gray-500">قراردادی یافت نشد.</li>)}
                    </ul>
                )}
            </div>
        )}
        <div className="relative" ref={projectInputRef}>
            <label className="block text-sm font-medium text-gray-700 mb-1">پروژه مرتبط</label>
             <div className="relative">
                <input type="text" placeholder="جستجو یا انتخاب کنید..." value={projectSearchTerm} onChange={handleProjectSearchChange} onFocus={() => setIsProjectDropdownOpen(true)} className="w-full p-2 pl-10 border border-gray-300 rounded-md" autoComplete="off"/>
                <button type="button" className="absolute inset-y-0 left-0 flex items-center px-2 text-gray-500" onClick={() => setIsProjectDropdownOpen(!isProjectDropdownOpen)}><ChevronUpDownIcon /></button>
             </div>
            {isProjectDropdownOpen && (
                <ul className="absolute z-10 w-full bg-white border border-gray-300 rounded-md mt-1 max-h-40 overflow-y-auto shadow-lg">
                    {filteredProjects.length > 0 ? (filteredProjects.map(project => (<li key={project.id} className="p-2 cursor-pointer hover:bg-gray-100" onClick={() => handleSelectProject(project)}>{project.name}</li>))) : (<li className="p-2 text-gray-500">پروژه‌ای یافت نشد.</li>)}
                </ul>
            )}
        </div>
        <div>
           <label className="block text-sm font-medium text-gray-700 mb-1">منبع اعتبار</label>
           <input type="text" className="w-full p-2 border border-gray-300 rounded-md bg-gray-100 cursor-not-allowed" value={selectedFinancialResourceName} readOnly/>
        </div>
      </div>
       
      {selectedProject && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-6">
            <h3 className="font-semibold text-md text-gray-800 mb-3">وضعیت مالی پروژه: {selectedProject.name}</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-2 rounded-md bg-white border"><p className="text-sm text-gray-500 text-center mb-1">بودجه کل</p><div className="text-center"><p className="font-bold text-blue-600">{selectedProject.budget.rial.toLocaleString()} <span className="text-xs">ریال</span></p></div></div>
                 <div className="p-2 rounded-md bg-white border"><p className="text-sm text-gray-500 text-center mb-1">هزینه شده</p><div className="text-center"><p className="font-bold text-orange-600">{selectedProject.spentAmount.rial.toLocaleString()} <span className="text-xs">ریال</span></p></div></div>
                 <div className="p-2 rounded-md bg-white border"><p className="text-sm text-gray-500 text-center mb-1">مانده</p><div className="text-center">{renderCurrency(projectRemainingBudget.rial, 'ریال')}</div></div>
            </div>
        </div>
      )}
      
      {isPettyCashFunding ? (
        <div className="space-y-4">
            <h2 className="text-xl font-semibold mb-2 text-gray-700 border-b pb-2">اطلاعات تامین تنخواه</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">انتخاب تنخواه بگیر</label>
                    <select value={selectedPettyCashHolderId} onChange={e => setSelectedPettyCashHolderId(e.target.value)} className="w-full p-2 border border-gray-300 rounded-md bg-white">
                        <option value="">-- انتخاب کنید --</option>
                        {availablePettyCashHolders.map(h => <option key={h.id} value={h.id}>{h.fullName}</option>)}
                    </select>
                 </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">مبلغ درخواستی (ریال)</label>
                    <input type="number" value={fundingAmount || ''} onChange={e => setFundingAmount(Number(e.target.value))} className="w-full p-2 border border-gray-300 rounded-md" placeholder="مبلغ مورد نظر را وارد کنید"/>
                 </div>
            </div>
            {selectedHolderStatus && (
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mt-4">
                    <h3 className="font-semibold text-md text-gray-800 mb-3">وضعیت اعتباری تنخواه بگیر</h3>
                     <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="p-2 rounded-md bg-white border text-center"><p className="text-sm text-gray-500 mb-1">سقف اعتبار</p><p className="font-bold text-blue-600">{selectedHolderStatus.limit.toLocaleString()} <span className="text-xs">ریال</span></p></div>
                        <div className="p-2 rounded-md bg-white border text-center"><p className="text-sm text-gray-500 mb-1">هزینه‌های در جریان</p><p className="font-bold text-orange-600">{selectedHolderStatus.used.toLocaleString()} <span className="text-xs">ریال</span></p></div>
                        <div className="p-2 rounded-md bg-white border text-center"><p className="text-sm text-gray-500 mb-1">مانده قابل درخواست</p>{renderCurrency(selectedHolderStatus.available, 'ریال')}</div>
                    </div>
                     {fundingAmount > selectedHolderStatus.available && (
                        <p className="text-xs text-red-600 mt-3 text-center">مبلغ درخواستی از مانده قابل درخواست بیشتر است.</p>
                     )}
                </div>
            )}
        </div>
      ) : (
        <>
            <h2 className="text-xl font-semibold mb-4 text-gray-700 border-b pb-2">فاکتورها</h2>
            {invoices.map((invoice, invoiceIndex) => (
                <div key={invoice.id} className="border border-gray-200 p-4 rounded-md mb-6 relative">
                  {invoices.length > 1 && (<button onClick={() => removeInvoice(invoice.id)} className="absolute top-2 left-2 text-red-500 hover:text-red-700"><XCircleIcon /></button>)}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">شماره فاکتور</label><input type="text" value={invoice.invoiceNumber} onChange={e => handleInvoiceChange(invoice.id, 'invoiceNumber', e.target.value)} className="w-full p-2 border border-gray-300 rounded-md" /></div>
                    <div className="relative">
                        <label className="block text-sm font-medium text-gray-700 mb-1">ذی‌نفع</label>
                        <div className="relative">
                            <input type="text" placeholder="جستجو یا انتخاب کنید..." value={beneficiaryComboboxState[invoice.id]?.searchTerm || ''} onChange={e => handleBeneficiarySearchChange(invoice.id, e.target.value)} onFocus={() => setBeneficiaryComboboxState(p => ({...p, [invoice.id]: {...p[invoice.id], isOpen: true}}))} className="w-full p-2 pl-10 border border-gray-300 rounded-md" autoComplete="off"/>
                            <button type="button" className="absolute inset-y-0 left-0 flex items-center px-2 text-gray-500" onClick={() => toggleBeneficiaryDropdown(invoice.id)}><ChevronUpDownIcon /></button>
                        </div>
                        {beneficiaryComboboxState[invoice.id]?.isOpen && (
                            <ul className="absolute z-10 w-full bg-white border border-gray-300 rounded-md mt-1 max-h-40 overflow-y-auto shadow-lg">
                                {filteredBeneficiaries(invoice.id).length > 0 ? (filteredBeneficiaries(invoice.id).map(b => (<li key={b.id} className="p-2 cursor-pointer hover:bg-gray-100" onClick={() => handleSelectBeneficiary(invoice.id, b)}>{b.fullName}</li>))) : (<li className="p-2 text-gray-500">موردی یافت نشد.</li>)}
                            </ul>
                        )}
                    </div>
                  </div>
                  <table className="w-full text-sm">
                    <thead><tr className="border-b"><th className="text-right p-1 font-medium">شرح</th><th className="text-right p-1 font-medium w-24">تعداد</th><th className="text-right p-1 font-medium w-48">قیمت واحد</th><th className="text-right p-1 font-medium w-40">جمع</th><th className="w-10"></th></tr></thead>
                    <tbody>{invoice.items.map((item, itemIndex) => (<tr key={item.id}><td><input type="text" value={item.description} onChange={e => handleItemChange(invoice.id, item.id, 'description', e.target.value)} className="w-full p-1 border-b" /></td><td><input type="number" value={item.quantity} onChange={e => handleItemChange(invoice.id, item.id, 'quantity', Number(e.target.value))} className="w-full p-1 border-b" /></td><td><div className="flex items-center"><input type="number" value={item.unitPrice} onChange={e => handleItemChange(invoice.id, item.id, 'unitPrice', Number(e.target.value))} className="w-2/3 p-1 border-b" /><select value={item.currency} onChange={e => handleItemChange(invoice.id, item.id, 'currency', e.target.value)} className="w-1/3 p-1 border-b bg-gray-50 text-xs focus:ring-0 focus:border-gray-300 border-gray-300"><option value="rial">ریال</option><option value="usd">دلار</option><option value="eur">یورو</option></select></div></td><td><input type="text" readOnly value={calculateItemTotal(item).toLocaleString()} className="w-full p-1 bg-gray-50 text-left" dir="ltr" /></td><td>{invoice.items.length > 1 && (<button onClick={() => removeInvoiceItem(invoice.id, item.id)} className="text-red-500"><XCircleIcon className="w-5 h-5" /></button>)}</td></tr>))}</tbody>
                  </table>
                  <button onClick={() => addInvoiceItem(invoice.id)} className="text-green-600 hover:text-green-800 flex items-center mt-2 text-sm"><PlusCircleIcon className="w-5 h-5 ml-1" /> افزودن ردیف</button>
                </div>
            ))}
            {!isPettyCashFunding && <button onClick={addInvoice} className="text-purple-600 hover:text-purple-800 flex items-center mt-4 text-sm font-semibold"><PlusCircleIcon className="w-5 h-5 ml-1" /> افزودن فاکتور جدید</button>}
        </>
      )}
      
      <div className="border-t mt-6 pt-6">
          <div className="flex justify-between items-center bg-gray-100 p-4 rounded-lg">
              <span className="font-bold text-lg">جمع کل مبلغ درخواستی:</span>
              <div className="font-bold text-2xl text-purple-700 text-left" dir="ltr">
                  {totalAmount.rial > 0 && <div>{totalAmount.rial.toLocaleString()} <span className="text-base font-sans">IRR</span></div>}
                  {totalAmount.usd > 0 && <div>{totalAmount.usd.toLocaleString()} <span className="text-base font-sans">USD</span></div>}
                  {totalAmount.eur > 0 && <div>{totalAmount.eur.toLocaleString()} <span className="text-base font-sans">EUR</span></div>}
                  {finalAmount === 0 && <div>0 <span className="text-base font-sans">IRR</span></div>}
              </div>
          </div>
          {isOverBudget && (
            <div className="mt-4 p-3 bg-red-50 text-red-700 border-r-4 border-red-500 rounded-md flex items-center">
                <InformationCircleIcon className="w-6 h-6 ml-2" />
                <div>
                    <p className="font-bold">هشدار: مبلغ درخواست (ریالی) از بودجه باقی‌مانده پروژه بیشتر است.</p>
                    <p className="text-sm">مانده پروژه: {projectRemainingBudget.rial.toLocaleString()} ریال</p>
                </div>
            </div>
          )}
      </div>

      <div className="mt-8 flex justify-end space-x-4 space-x-reverse">
        <button onClick={() => setCurrentPage('DASHBOARD')} className="px-6 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">انصراف</button>
        <button onClick={handleSubmit} disabled={isSubmitting || !isFormValid} className="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 font-bold disabled:bg-gray-400 disabled:cursor-not-allowed">
          {isSubmitting ? 'در حال ثبت...' : (requestToEdit ? 'ویرایش و ارسال مجدد' : 'ثبت و ارسال')}
        </button>
      </div>
    </div>
  );
};

export default NewRequestForm;
