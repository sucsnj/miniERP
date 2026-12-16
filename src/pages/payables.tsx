import { useEffect, useMemo, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useToast } from '../hooks/useToast';
import { usePayables } from '../hooks/usePayables';
import {
  useCreateAccount,
  useUpdateAccount,
  useDeleteAccount,
  usePayAccount,
  useCancelPayment,
} from '../hooks/usePayablesMutations';
import {
  type DistributorConfig,
} from '../services/payablesService';
import { previewInvoiceItems, type ImportedProduct } from '../services/productsService';
import { findDistributor } from '../utils/distributors';
import { matchesPayableSearch } from '../utils/payables';
import MissingDistributorModal from '@/components/payables/MissingDistributorModal';
import { fetchDistributors } from '../services/adminService';
import { writeStoredValue } from '../utils/storage';
import Agenda from '@/components/payables/Agenda';
import Summary from '@/components/summary/Summary';
import PayablesHeader from '@/components/payables/PayablesHeader';
import PayablesFilterPanel from '@/components/payables/PayablesFilterPanel';
import PayablesAccountModal from '@/components/payables/PayablesAccountModal';
import PayablesPaymentModal from '@/components/payables/PayablesPaymentModal';
import parseNumber from '../utils/number';
import PayablesLastTen from '@/components/payables/PayablesLastTen';
import PayablesModals from '@/components/payables/PayablesModals';
import styles from '@/styles/payables.module.css';
import PageShell from '@/components/common/PageShell';
import type { AccountDetails } from '../services/payablesService';
import { highlightField } from '../utils/forms';
import { useShortcuts } from '../utils/shortcuts';
import { getDateArray, toTimestamp, now } from '../utils/date';
import { validateRequired, validateCurrency } from '../utils/validation';
import { useAuth } from '../contexts/AuthContext';
import { useSettings } from '../contexts/SettingsContext';
import { identityFromUser, tenantKeys } from '../utils/queryKeys';
import { isInvoicesMonthQuery } from '../utils/queryPredicates';
import Button from '@/components/common/Button';
import NoteAddIcon from '@mui/icons-material/NoteAdd';
import ImportExportIcon from '@mui/icons-material/ImportExport';
import ImportItemsModal from '@/components/import/ImportItemsModal';

const today = now().format('YYYY-MM-DD');

// Componente React.
const Payables: React.FC = () => {
  const [year, setYear] = useState(getDateArray()[2]);
  const [month, setMonth] = useState(getDateArray()[1]);
  const {
    accountsYear,
    loadYearAccounts: loadAccounts,
  } = usePayables();
  const createAccountMutation = useCreateAccount();
  const updateAccountMutation = useUpdateAccount();
  const deleteAccountMutation = useDeleteAccount();
  const payAccountMutation = usePayAccount();
  const cancelPaymentMutation = useCancelPayment();

  const [distributor, setDistributor] = useState('');
  const [amount, setAmount] = useState('');
  const [dueDate, setDueDate] = useState(today);
  const [documentNumber, setDocumentNumber] = useState('');
  const [bankNotes, setBankNotes] = useState('');
  const [selectedAccount, setSelectedAccount] = useState<AccountDetails | null>(null);
  const [paymentAccount, setPaymentAccount] = useState<AccountDetails | null>(null);
  const [distributorFilter, setDistributorFilter] = useState('');
  const [extraDistributorNames, setExtraDistributorNames] = useState<string[]>([]);
  const [statusFilter, setStatusFilter] = useState<'Todos' | 'Pendente' | 'Pago'>(() => {
    if (typeof window === 'undefined') return 'Todos';
    const saved = window.localStorage.getItem('filtroStatusContas');
    return saved === 'Pendente' || saved === 'Pago' || saved === 'Todos' ? saved : 'Todos';
  });
  const [dueDateFromFilter, setDueDateFromFilter] = useState(() => {
    if (typeof window === 'undefined') return today;
    const saved = window.localStorage.getItem('filtroVencimentoDe');
    if (saved) return saved;
    window.localStorage.setItem('filtroVencimentoDe', today);
    return today;
  });
  const [dueDateToFilter, setDueDateToFilter] = useState(() => {
    if (typeof window === 'undefined') return today;
    const saved = window.localStorage.getItem('filtroVencimentoAte');
    if (saved) return saved;
    window.localStorage.setItem('filtroVencimentoAte', today);
    return today;
  });
  const distributorInputRef = useRef<HTMLInputElement | null>(null);
  const amountInputRef = useRef<HTMLInputElement | null>(null);
  const dataInputRef = useRef<HTMLInputElement | null>(null);
  const documentInputRef = useRef<HTMLInputElement | null>(null);
  const xmlInputRef = useRef<HTMLInputElement | null>(null);

  const [accountFormOpen, setAccountFormOpen] = useState(false);
  const [payModalOpen, setPayModalOpen] = useState(false);
  const [paymentSource, setPaymentSource] = useState('');
  const [importDistributorOpen, setImportDistributorOpen] = useState(false);
  const [importMatchedDistributor, setImportMatchedDistributor] = useState<DistributorConfig | null>(null);
  const [importGroupQueue, setImportGroupQueue] = useState<{ matched: DistributorConfig | null; emitterName: string; emitterTaxId: string | null; invoiceTotal: string; invoiceNumber: string; xmls: string[]; file: File }[]>([]);
  const [multiImport, setMultiImport] = useState(false);
  const [importXmls, setImportXmls] = useState<string[]>([]);
  const [productImportOpen, setProductImportOpen] = useState(false);
  const [productImportFile, setProductImportFile] = useState<File | null>(null);
  const [productImportProducts, setProductImportProducts] = useState<ImportedProduct[] | null>(null);
  const [importDistributorInfo, setImportDistributorInfo] = useState<{ emitterName: string; emitterTaxId: string | null; invoiceTotal: string; invoiceNumber: string } | null>(null);
  const [distributorConfigs, setDistributorConfigs] = useState<DistributorConfig[]>([]);

  const handleStatusFilterChange = (value: 'Todos' | 'Pendente' | 'Pago') => {
    setStatusFilter(value);
    if (typeof window !== 'undefined') {
      writeStoredValue('filtroStatusContas', value);
    }
  };

  const handleDueDateFromChange = (value: string) => {
    setDueDateFromFilter(value);
    if (typeof window !== 'undefined') {
      writeStoredValue('filtroVencimentoDe', value);
      if (value > dueDateToFilter) {
        writeStoredValue('filtroVencimentoAte', value);
      }
    }
    if (value > dueDateToFilter) {
      setDueDateToFilter(value);
    }
  };

  const handleDueDateToChange = (value: string) => {
    setDueDateToFilter(value);
    if (typeof window !== 'undefined') {
      writeStoredValue('filtroVencimentoAte', value);
      if (value < dueDateFromFilter) {
        writeStoredValue('filtroVencimentoDe', value);
      }
    }
    if (value < dueDateFromFilter) {
      setDueDateFromFilter(value);
    }
  };

  const { showToast } = useToast();
  const { user } = useAuth();
  const { companySettings } = useSettings();
  const queryClient = useQueryClient();
  const isAdmin = user?.role === 'admin';

  const accountDistributorNames = useMemo(
    () =>
      Array.from(new Set(accountsYear.map((account) => account.supplierName).filter(Boolean))).sort((a, b) =>
        a.localeCompare(b, 'pt-BR')
      ),
    [accountsYear]
  );

  useEffect(() => {
    if (!isAdmin) return;
    let active = true;
    fetchDistributors()
      .then((result) => {
        if (!active) return;
        setExtraDistributorNames(result.distributors.map((item) => item.name).filter(Boolean));
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [isAdmin]);

  const distributorOptions = useMemo(
    () =>
      Array.from(new Set([...accountDistributorNames, ...extraDistributorNames])).sort((a, b) =>
        a.localeCompare(b, 'pt-BR')
      ),
    [accountDistributorNames, extraDistributorNames]
  );

  const resetForm = () => {
    setDistributor('');
    setAmount('');
    setDueDate(today);
    setDocumentNumber('');
    setBankNotes('');
  };

  const clearFormFields = () => {
    setDistributor('');
    setAmount('');
    setDueDate(today);
    setDocumentNumber('');
    setBankNotes('');
    distributorInputRef.current?.focus();
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    // Validações de campos obrigatórios e formato (contrato ADR 0002)
    const distributorCheck = validateRequired(distributor, 'Distribuidora');
    if (!distributorCheck.ok) {
      showToast(distributorCheck.message ?? 'Campo obrigatório.', 'error');
      highlightField(distributorInputRef);
      return;
    }

    const amountCheck = validateRequired(amount, 'Valor');
    if (!amountCheck.ok) {
      showToast(amountCheck.message ?? 'Campo obrigatório.', 'error');
      highlightField(amountInputRef);
      return;
    }

    const amountFormat = validateCurrency(amount);
    if (!amountFormat.ok) {
      showToast(amountFormat.message ?? 'Valor inválido.', 'error');
      highlightField(amountInputRef);
      return;
    }

    const dueDateCheck = validateRequired(dueDate, 'Vencimento');
    if (!dueDateCheck.ok) {
      showToast(dueDateCheck.message ?? 'Campo obrigatório.', 'error');
      highlightField(dataInputRef);
      return;
    }

    const documentCheck = validateRequired(documentNumber, 'Documento');
    if (!documentCheck.ok) {
      showToast(documentCheck.message ?? 'Campo obrigatório.', 'error');
      highlightField(documentInputRef);
      return;
    }

    const numericAmount = parseNumber(amount);
    if (Number.isNaN(numericAmount) || numericAmount <= 0) {
      showToast('Valor deve ser um número maior que zero.', 'error');
      return;
    }

    try {
      await createAccountMutation.mutateAsync({
        supplierName: distributor,
        amount: numericAmount,
        dueDate,
        document: documentNumber,
        bankNotes,
      });
      showToast('Conta registrada com sucesso.', 'success');

      resetForm();
      setAccountFormOpen(false);
      await Promise.all([loadAccounts()]);
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Erro ao salvar a conta.', 'error');
    }
  };

  const handleCancelEdit = () => {
    resetForm();
    setAccountFormOpen(false);
  };

  const openNewAccount = () => {
    resetForm();
    setAccountFormOpen(true);
  };

  const handleView = (account: AccountDetails) => setSelectedAccount(account);

  const updateAccountField = async (
    account: AccountDetails,
    field: 'supplierName' | 'amount' | 'dueDate' | 'document' | 'bankNotes' | 'paymentSource',
    value: string
  ): Promise<boolean> => {
    const supplierName = field === 'supplierName' ? value.trim() : account.supplierName;
    const document = field === 'document' ? value.trim() : account.document;
    const dueDateField = field === 'dueDate' ? value : account.dueDate;
    const paymentSource = field === 'paymentSource' ? value.trim() : (account.paymentSource ?? '');
    let amountValue = account.amount;

    if (field === 'amount') {
      const parsedAmount = parseNumber(value);
      if (Number.isNaN(parsedAmount) || parsedAmount <= 0) {
        showToast('Valor deve ser um número maior que zero.', 'error');
        return false;
      }
      amountValue = parsedAmount;
    }

    if (!supplierName || !document || !dueDateField) {
      showToast('Campo obrigatório.', 'error');
      return false;
    }

    try {
      const updated = {
        ...account,
        supplierName,
        amount: amountValue,
        dueDate: dueDateField,
        document,
        bankNotes: field === 'bankNotes' ? value.trim() : (account.bankNotes ?? ''),
        paymentSource,
      };

      await updateAccountMutation.mutateAsync(updated);
      setSelectedAccount(updated);
      showToast('Conta atualizada com sucesso.', 'success');
      return true;
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Erro ao atualizar a conta.', 'error');
      return false;
    }
  };

  const changeAccountStatus = async (
    account: AccountDetails,
    status: AccountDetails['status']
  ): Promise<boolean> => {
    try {
      if (status === 'Pago') {
        setSelectedAccount(null);
        openPaymentModal(account);
      } else {
        await cancelPaymentMutation.mutateAsync({ id: account.id });
        setSelectedAccount({ ...account, status: 'Pendente', paymentSource: '' });
        showToast('Pagamento cancelado e conta voltou a Pendente.', 'success');
      }
      return true;
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Erro ao atualizar o status da conta.', 'error');
      return false;
    }
  };

  const openPaymentModal = (account: AccountDetails) => {
    setPaymentAccount(account);
    setPaymentSource(account.paymentSource ?? '');
    setPayModalOpen(true);
  };

  const confirmPayment = async (selectedPaymentSource = paymentSource) => {
    if (!paymentAccount) return;

    try {
      await payAccountMutation.mutateAsync({
        id: paymentAccount.id,
        paymentSource: selectedPaymentSource.trim(),
      });
      if (user) {
        const identity = identityFromUser(user);
        await queryClient.invalidateQueries({ queryKey: tenantKeys.companySettings(identity) });
      }
      showToast('Conta paga com sucesso.', 'success');
      setPayModalOpen(false);
      setPaymentAccount(null);
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Erro ao pagar conta.', 'error');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteAccountMutation.mutateAsync({ id });
      showToast('Conta excluída com sucesso.', 'success');
      setSelectedAccount((current) => (current?.id === String(id) ? null : current));
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Erro ao excluir a conta.', 'error');
    }
  };

  // Função para importação de XML
  const handleImportXml = async () => {
    xmlInputRef.current?.click();
  };

  const loadImportGroup = (group: { matched: DistributorConfig | null; emitterName: string; emitterTaxId: string | null; invoiceTotal: string; invoiceNumber: string; xmls: string[]; file: File }) => {
    setImportXmls(group.xmls);
    setProductImportFile(group.file);
    setProductImportProducts(null);
    setImportDistributorInfo({ emitterName: group.emitterName, emitterTaxId: group.emitterTaxId, invoiceTotal: group.invoiceTotal, invoiceNumber: group.invoiceNumber });
    setImportMatchedDistributor(group.matched);
    setImportDistributorOpen(true);
  };

  const handleImportXmlFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = '';
    if (files.length === 0) return;

    try {
      const configs = distributorConfigs.length > 0 ? distributorConfigs : (await fetchDistributors().catch(() => ({ distributors: [] }))).distributors;
      if (distributorConfigs.length === 0 && configs.length > 0) setDistributorConfigs(configs);

      // Parse all files first
      const items = await Promise.all(files.map(async (file) => {
        const text = await file.text();
        const parsed = new DOMParser().parseFromString(text, 'text/xml');
        const emit = parsed.getElementsByTagName('emit')[0];
        const emitterName = emit?.getElementsByTagName('xNome')[0]?.textContent?.trim() ?? '';
        const emitterTaxId =
          emit?.getElementsByTagName('CNPJ')[0]?.textContent?.trim() ??
          emit?.getElementsByTagName('CPF')[0]?.textContent?.trim() ??
          null;
        const invoiceTotal = parsed.getElementsByTagName('vNF')[0]?.textContent?.trim() ?? '';
        const invoiceNumber = parsed.getElementsByTagName('nNF')[0]?.textContent?.trim() ?? '';
        const matched = findDistributor(configs as unknown as Parameters<typeof findDistributor>[0], emitterName, emitterTaxId);
        return { file, text, emitterName, emitterTaxId, invoiceTotal, invoiceNumber, matched };
      }));

      setMultiImport(files.length > 1);

      // Group by distributor
      const groups: { matched: DistributorConfig | null; emitterName: string; emitterTaxId: string | null; invoiceTotal: string; invoiceNumber: string; xmls: string[]; file: File }[] = [];
      for (const it of items) {
        const key = it.matched?.id ?? `missing:${it.emitterTaxId ?? it.emitterName}`;
        const existing = groups.find((g) => (g.matched?.id ?? `missing:${g.emitterTaxId ?? g.emitterName}`) === key);
        if (existing) {
          existing.xmls = [...existing.xmls, it.text];
        } else {
          groups.push({
            matched: it.matched ?? null,
            emitterName: it.emitterName,
            emitterTaxId: it.emitterTaxId,
            invoiceTotal: it.invoiceTotal,
            invoiceNumber: it.invoiceNumber,
            xmls: [it.text],
            file: it.file,
          });
        }
      }
      if (groups.length === 0) return;

      setImportGroupQueue(groups.slice(1));
      loadImportGroup(groups[0]);
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Erro ao ler arquivo XML', 'error');
    }
  };

  const closeProductImportModal = () => {
    setProductImportOpen(false);
    setProductImportFile(null);
    setProductImportProducts(null);
  };

  const filteredAccounts = useMemo(() => {
    return accountsYear.filter((account) => {
      const matchesSearch = matchesPayableSearch(account, distributorFilter);
      const matchesStatus = statusFilter === 'Todos' || account.status === statusFilter;
      const matchesDueDateFrom = dueDateFromFilter ? account.dueDate >= dueDateFromFilter : true;
      const matchesDueDateTo = dueDateToFilter ? account.dueDate <= dueDateToFilter : true;
      return matchesSearch && matchesStatus && matchesDueDateFrom && matchesDueDateTo;
    });
  }, [accountsYear, distributorFilter, statusFilter, dueDateFromFilter, dueDateToFilter]);

  const latestAccounts = useMemo(() => {
    return [...accountsYear]
      .sort((a, b) => {
        const dateA = toTimestamp(a.createdAt || '1970-01-01T00:00:00');
        const dateB = toTimestamp(b.createdAt || '1970-01-01T00:00:00');
        return dateB - dateA;
      })
      .slice(0, 10);
  }, [accountsYear]);

  // Limpa formulário de registro de conta ao pressionar esc
  useShortcuts(['Escape'], () => {
    if (typeof document !== 'undefined' && document.body.classList.contains('modal-open')) return;

    resetForm();
  });

  return (
    <PageShell className={styles.contasPage}>
      <main className={styles.contasGrid}>
        <div className={styles.contasColumn}>
        <PayablesHeader/>
        <section className={`${styles.contasPanel} ${styles.detailPanel}`}>
          <PayablesFilterPanel
          distributorFilter={distributorFilter}
          setDistributorFilter={setDistributorFilter}
          distributorOptions={distributorOptions}
            statusFilter={statusFilter}
            setStatusFilter={handleStatusFilterChange}
            dueDateFromFilter={dueDateFromFilter}
            setDueDateFromFilter={handleDueDateFromChange}
            dueDateToFilter={dueDateToFilter}
            setDueDateToFilter={handleDueDateToChange}
            today={today}
            filteredAccounts={filteredAccounts}
            handleView={handleView}
            handleDelete={handleDelete}
            canWrite={isAdmin}
            handleStartPayment={openPaymentModal}
            onClearFilters={() => {
              setDistributorFilter('');
              handleStatusFilterChange('Todos');
              setDueDateFromFilter(today);
              setDueDateToFilter(today);

              if (typeof window !== 'undefined') {
                writeStoredValue('filtroVencimentoDe', today);
                writeStoredValue('filtroVencimentoAte', today);
              }
            }}
          />

          {isAdmin ? (
            <div className={styles.accountActions}>
              <Button type="button" variant="success" size="sm" onClick={openNewAccount} leftIcon={<NoteAddIcon />}>
                Nova Conta
              </Button>
              <Button type="button" variant="info" size="sm" onClick={handleImportXml} leftIcon={<ImportExportIcon />}>
                Importar XML
              </Button>
            </div>
          ) : null}

          <PayablesLastTen
            latestAccounts={latestAccounts}
            handleView={handleView}
            handleDelete={handleDelete}
            canWrite={isAdmin}
          />
        </section>

        {/* #Resumo */}
        <Summary accountsYear={accountsYear} year={year} month={month} setYear={setYear} setMonth={setMonth} />
        </div>

        {/* #Agenda */}
        <div className={styles.contasColumn}>
          <Agenda accountsMonth={accountsYear} accountsYear={accountsYear} />
        </div>

      </main>

       <input
         ref={xmlInputRef}
         type="file"
         accept=".xml"
         multiple
         className="hidden"
         onChange={(event) => void handleImportXmlFile(event)}
         aria-label="Arquivo XML da nota fiscal"
       />

      {importDistributorOpen && importDistributorInfo && (
        <MissingDistributorModal
          key={importMatchedDistributor?.id ?? importDistributorInfo.emitterTaxId ?? importDistributorInfo.emitterName}
          xmls={importXmls}
          emitterName={importDistributorInfo.emitterName}
          emitterTaxId={importDistributorInfo.emitterTaxId}
          availableDistributors={distributorConfigs}
          matchedDistributor={importMatchedDistributor}
          restrictToValues={multiImport}
          onClose={() => {
            setImportDistributorOpen(false);
            setImportXmls([]);
            setProductImportFile(null);
            setProductImportProducts(null);
            setImportDistributorInfo(null);
            setImportMatchedDistributor(null);
            setImportGroupQueue([]);
            setMultiImport(false);
          }}
          onImported={async (recordsCount, importType) => {
            setImportDistributorOpen(false);
            if (user) {
              const identity = identityFromUser(user);
              void queryClient.invalidateQueries({
                predicate: (query) => isInvoicesMonthQuery(query, identity),
                refetchType: 'all',
              });
            }
            try {
              const r = await fetchDistributors();
              if (r?.distributors) setDistributorConfigs(r.distributors);
            } catch {
              // ignore
            }
            if (importType === 'values' || importType === 'both') {
              void loadAccounts();
            }
            if (importType === 'products' || importType === 'both') {
              if (importXmls.length > 0) {
                void previewInvoiceItems(importXmls[0]).then((preview) => {
                  const items = preview?.ok && preview.produtos ? preview.produtos : null;
                  if (items && items.length > 0) setProductImportProducts(items);
                  if (items && items.length === 0) {
                    setProductImportFile(null);
                    setProductImportProducts(null);
                  }
                });
              }
              setProductImportOpen(true);
            }
            if (importGroupQueue.length > 0) {
              const next = importGroupQueue[0];
              setImportGroupQueue(importGroupQueue.slice(1));
              loadImportGroup(next);
            } else {
              setImportGroupQueue([]);
              setMultiImport(false);
              setImportXmls([]);
              setImportDistributorInfo(null);
              setImportMatchedDistributor(null);
            }
          }}
        />
      )}

      {productImportOpen && (
        <ImportItemsModal
          initialFile={productImportFile}
          initialProducts={productImportProducts}
          onClose={closeProductImportModal}
          onImportSuccess={() => {
            closeProductImportModal();
            showToast('Produtos importados com sucesso!', 'success');
          }}
        />
      )}

      <PayablesAccountModal
        isOpen={accountFormOpen}
        onClose={handleCancelEdit}
        distributor={distributor}
        setDistributor={setDistributor}
        amount={amount}
        setAmount={setAmount}
        dueDate={dueDate}
        setDueDate={setDueDate}
        document={documentNumber}
        setDocument={setDocumentNumber}
        bankNotes={bankNotes}
        setBankNotes={setBankNotes}
        onSubmit={handleSubmit}
        onReset={clearFormFields}
        distributorInputRef={distributorInputRef}
        amountInputRef={amountInputRef}
        dataInputRef={dataInputRef}
        documentInputRef={documentInputRef}
      />



      <PayablesPaymentModal
        account={paymentAccount}
        isOpen={payModalOpen}
        paymentSource={paymentSource}
        paymentSourceOptions={companySettings?.paymentSourceOptions ?? []}
        setPaymentSource={setPaymentSource}
        onClose={() => {
          setPayModalOpen(false);
          setPaymentAccount(null);
        }}
        onConfirm={confirmPayment}
      />

      <PayablesModals
        selectedAccount={payModalOpen ? null : selectedAccount}
        onCloseSelectedAccount={() => setSelectedAccount(null)}
        onUpdateField={updateAccountField}
        onStatusChange={changeAccountStatus}
        canWrite={isAdmin}
      />
    </PageShell>
  );
};

export default Payables;
