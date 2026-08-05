import React, { useMemo, useState } from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import { Header } from '../../components/Header';
import { EditExpenseSheet } from '../../components/EditExpenseSheet';
import { EditDepositSheet } from '../../components/EditDepositSheet';
import { EditTransferSheet } from '../../components/EditTransferSheet';
import { MovementByAccount } from './components/MovementByAccount';
import { useMovementsByRange } from '../../hooks/useMovementsByRange';
import { useTheme } from '../../theme';
import { ACCOUNT_LABELS } from '../../constants';
import { getRangeForPeriod, getTodayISO } from '../../utils/date';
import type { RootStackParamList } from '../../navigation/types';
import type { RealExpense, Deposit, Transfer, AccountType, Movement } from '../../types/models';

type Route = RouteProp<RootStackParamList, 'AccountDetail'>;

export function AccountDetailScreen(): React.JSX.Element {
  const navigation = useNavigation();
  const route = useRoute<Route>();
  const cuentaTipo = route.params.cuentaTipo as AccountType;
  const { colors } = useTheme();
  
  const [editingExpense, setEditingExpense] = useState<RealExpense | null>(null);
  const [editingDeposit, setEditingDeposit] = useState<Deposit | null>(null);
  const [editingTransfer, setEditingTransfer] = useState<Transfer | null>(null);

  // Por ahora mostramos los del mes actual (podemos expandir el rango si es necesario)
  const range = useMemo(() => getRangeForPeriod('month', getTodayISO()), []);
  const { movements, isLoading } = useMovementsByRange(range.inicio, range.fin);

  const accountMovements = useMemo(() => {
    return movements.filter(m => {
      if (m.type === 'EXPENSE') return m.cuentaTipo === cuentaTipo;
      if (m.type === 'DEPOSIT') return m.cuentaTipo === cuentaTipo;
      if (m.type === 'TRANSFER') return m.origenTipo === cuentaTipo || m.destinoTipo === cuentaTipo;
      return false;
    });
  }, [movements, cuentaTipo]);

  function handleEditMovement(m: Movement) {
    if (m.type === 'EXPENSE') setEditingExpense(m);
    else if (m.type === 'DEPOSIT') setEditingDeposit(m);
    else if (m.type === 'TRANSFER') setEditingTransfer(m);
  }

  return (
    <SafeAreaView style={[s.safe, { backgroundColor: colors.bg }]} edges={['top', 'left', 'right']}>
      <Header
        title={ACCOUNT_LABELS[cuentaTipo]}
        onBack={() => navigation.goBack()}
      />
      
      <MovementByAccount
        movements={accountMovements}
        isLoading={isLoading}
        onEditExpense={handleEditMovement}
      />

      <EditExpenseSheet
        visible={editingExpense !== null}
        expense={editingExpense}
        onClose={() => setEditingExpense(null)}
        onSaved={() => setEditingExpense(null)}
        onDeleted={() => setEditingExpense(null)}
      />

      <EditDepositSheet
        visible={editingDeposit !== null}
        deposit={editingDeposit}
        onClose={() => setEditingDeposit(null)}
        onSaved={() => setEditingDeposit(null)}
        onDeleted={() => setEditingDeposit(null)}
      />

      <EditTransferSheet
        visible={editingTransfer !== null}
        transfer={editingTransfer}
        onClose={() => setEditingTransfer(null)}
        onSaved={() => setEditingTransfer(null)}
        onDeleted={() => setEditingTransfer(null)}
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1 },
});
