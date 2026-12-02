import React, { useMemo, useState } from 'react';
import { Modal, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useGarage } from '../context/GarageContext';
import { ActionButton, Badge, Page, PageTitle, SectionTitle, TopBar } from '../components/GarageUI';
import { colors } from '../theme';

const suppliers = ['Metro Auto Supply', 'Emecho Parts Hub'];

function PartCard({ part, quantity, onChangeQuantity }) {
  const available = part.available == null ? part.stock : part.available;
  const low = available <= part.minimum;
  return (
    <View style={styles.partCard}>
      <View style={styles.partTop}>
        <View style={[styles.partIcon, low && { backgroundColor: colors.orangeTint }]}>
          <MaterialCommunityIcons name="cog-outline" size={21} color={low ? colors.orange : colors.green} />
        </View>
        <Badge label={low ? `${available} available · low` : `${available} available`} tone={low ? 'warning' : 'success'} />
      </View>
      <Text style={styles.partName}>{part.name}</Text>
      <Text style={styles.sku}>{part.sku} · {part.supplier}</Text>
      <Text style={styles.barcodeText}>EAN-13 · {part.barcode}</Text>
      <View style={styles.partFooter}>
        <Text style={styles.price}>{formatCurrency(part.price)}</Text>
        {quantity ? (
          <View style={styles.quantityControl}>
            <TouchableOpacity onPress={() => onChangeQuantity(quantity - 1)} style={styles.quantityButton} accessibilityRole="button" accessibilityLabel={`Remove one ${part.name}`}>
              <MaterialCommunityIcons name="minus" size={16} color={colors.ink} />
            </TouchableOpacity>
            <Text style={styles.quantityValue}>{quantity}</Text>
            <TouchableOpacity onPress={() => onChangeQuantity(quantity + 1)} style={styles.quantityButton} accessibilityRole="button" accessibilityLabel={`Add one ${part.name}`}>
              <MaterialCommunityIcons name="plus" size={16} color={colors.ink} />
            </TouchableOpacity>
          </View>
        ) : (
          <ActionButton label="Add" icon="plus" onPress={() => onChangeQuantity(1)} compact />
        )}
      </View>
    </View>
  );
}

function OrderReviewModal({ visible, onClose, onPlace, items, total }) {
  const [supplier, setSupplier] = useState(suppliers[0]);
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalBackdrop}>
        <View style={styles.modalCard}>
          <View style={styles.modalHeader}>
            <View>
              <Text style={styles.modalEyebrow}>PURCHASE ORDER</Text>
              <Text style={styles.modalTitle}>Review your order</Text>
            </View>
            <TouchableOpacity onPress={onClose} accessibilityRole="button" accessibilityLabel="Close">
              <MaterialCommunityIcons name="close" size={22} color={colors.muted} />
            </TouchableOpacity>
          </View>
          <Text style={styles.fieldLabel}>Choose a supplier</Text>
          {suppliers.map((item) => {
            const selected = supplier === item;
            return (
              <TouchableOpacity key={item} onPress={() => setSupplier(item)} style={[styles.supplierOption, selected && styles.supplierSelected]} accessibilityRole="button" accessibilityState={{ selected }}>
                <MaterialCommunityIcons name={selected ? 'radiobox-marked' : 'radiobox-blank'} size={19} color={selected ? colors.green : colors.muted} />
                <Text style={[styles.supplierText, selected && { color: colors.greenDark }]}>{item}</Text>
              </TouchableOpacity>
            );
          })}
          <View style={styles.orderItems}>
            {items.map((item) => (
              <View key={item.id} style={styles.orderLine}>
                <Text style={styles.orderItemName} numberOfLines={1}>{item.name} × {item.quantity}</Text>
                <Text style={styles.orderItemPrice}>{formatCurrency(item.price * item.quantity)}</Text>
              </View>
            ))}
          </View>
          <View style={styles.totalLine}>
            <Text style={styles.totalLabel}>Estimated total</Text>
            <Text style={styles.totalPrice}>{formatCurrency(total)}</Text>
          </View>
          <Text style={styles.modalNote}>This records a purchase order for your garage. Supplier fulfillment is not connected yet.</Text>
          <View style={styles.modalActions}>
            <ActionButton label="Cancel" variant="secondary" onPress={onClose} />
            <ActionButton
              label="Create order"
              icon="arrow-right"
              onPress={() => {
                onClose();
                onPlace(supplier);
              }}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

function formatCurrency(value) {
  return `₹${value.toLocaleString('en-IN')}`;
}

export default function PartsScreen() {
  const { parts, cart, orders, setCartQuantity, placeOrder, receiveOrder, scanInventory } = useGarage();
  const [view, setView] = useState('Catalog');
  const [query, setQuery] = useState('');
  const [barcode, setBarcode] = useState('');
  const [scanMessage, setScanMessage] = useState('');
  const [scanning, setScanning] = useState(false);
  const [reviewVisible, setReviewVisible] = useState(false);
  const cartItems = useMemo(() => parts
    .filter((part) => cart[part.id])
    .map((part) => ({ ...part, quantity: cart[part.id] })), [parts, cart]);
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const lowStock = parts.filter((part) =>
    (part.available == null ? part.stock : part.available) <= part.minimum
  ).length;
  const visibleParts = parts.filter((part) =>
    `${part.name} ${part.sku} ${part.supplier} ${part.barcode || ''}`.toLowerCase().includes(query.trim().toLowerCase())
  );

  const submitOrder = (supplier) => {
    placeOrder(supplier);
    setReviewVisible(false);
    setView('Orders');
  };

  const scanBarcode = async () => {
    const code = barcode.trim();
    if (!code || scanning) return;
    setScanning(true);
    setScanMessage('Looking up barcode…');
    try {
      const result = await scanInventory(code);
      setQuery(result.part.sku);
      setView('Catalog');
      setScanMessage(`${result.part.name} · ${result.inventory.available} available`);
      setBarcode('');
    } catch (error) {
      setScanMessage(error.message || 'Could not look up this barcode.');
    } finally {
      setScanning(false);
    }
  };

  return (
    <Page>
      <TopBar />
      <PageTitle
        eyebrow="INVENTORY · SUPPLY"
        title="Parts & orders"
        subtitle="Keep the right parts on hand. Create supplier orders without leaving the workshop."
      />

      <View style={styles.inventoryBanner}>
        <View style={styles.bannerContent}>
          <Text style={styles.inventoryEyebrow}>INVENTORY CHECK</Text>
          <Text style={styles.inventoryTitle}>{lowStock} parts running low</Text>
          <Text style={styles.inventorySubtitle}>Review stock and build a purchase order.</Text>
        </View>
        <MaterialCommunityIcons name="package-variant-closed" size={44} color={colors.lime} />
      </View>

      <View style={styles.viewSwitch}>
        {['Catalog', 'Orders'].map((item) => {
          const selected = view === item;
          return (
            <TouchableOpacity key={item} onPress={() => setView(item)} style={[styles.viewTab, selected && styles.viewTabSelected]} accessibilityRole="button" accessibilityState={{ selected }}>
              <Text style={[styles.viewTabText, selected && styles.viewTabTextSelected]}>{item}{item === 'Orders' ? ` · ${orders.length}` : ''}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {view === 'Catalog' ? (
        <>
          <View style={styles.barcodeBox}>
            <Text style={styles.fieldLabel}>Scan an item barcode</Text>
            <View style={styles.barcodeInputRow}>
              <TextInput
                value={barcode}
                onChangeText={setBarcode}
                onSubmitEditing={scanBarcode}
                placeholder="Scan EAN-13 or enter code"
                keyboardType="number-pad"
                style={styles.barcodeInput}
                returnKeyType="search"
                accessibilityLabel="Scan an inventory barcode"
              />
              <ActionButton label={scanning ? 'Looking up' : 'Look up'} icon="barcode-scan" onPress={scanBarcode} disabled={scanning || !barcode.trim()} compact />
            </View>
            {!!scanMessage && <Text style={styles.scanMessage} accessibilityLiveRegion="polite">{scanMessage}</Text>}
          </View>
          <View style={styles.searchBox}>
            <MaterialCommunityIcons name="magnify" size={18} color={colors.muted} />
            <TextInput value={query} onChangeText={setQuery} placeholder="Search parts, SKU, barcode, or supplier" style={styles.searchInput} returnKeyType="search" />
            {!!query && <TouchableOpacity onPress={() => setQuery('')} accessibilityRole="button" accessibilityLabel="Clear search"><MaterialCommunityIcons name="close-circle" size={17} color={colors.muted} /></TouchableOpacity>}
          </View>
          <SectionTitle title="Parts catalog" actionLabel={`${parts.length} items`} />
          {visibleParts.length ? visibleParts.map((part) => (
            <PartCard
              key={part.id}
              part={part}
              quantity={cart[part.id] || 0}
              onChangeQuantity={(quantity) => setCartQuantity(part.id, quantity)}
            />
          )) : (
            <View style={styles.emptyState}>
              <MaterialCommunityIcons name="magnify" size={26} color={colors.muted} />
              <Text style={styles.emptyText}>No parts match “{query}”.</Text>
            </View>
          )}
          {cartCount > 0 && (
            <View style={styles.cartBar}>
              <View style={{ flex: 1 }}>
                <Text style={styles.cartLabel}>{cartCount} {cartCount === 1 ? 'item' : 'items'} in order</Text>
                <Text style={styles.cartAmount}>{formatCurrency(cartTotal)}</Text>
              </View>
              <ActionButton label="Review order" icon="arrow-right" onPress={() => setReviewVisible(true)} />
            </View>
          )}
        </>
      ) : (
        <>
          <SectionTitle title="Purchase orders" actionLabel="Supplier orders" />
          {orders.length ? orders.map((order) => {
            const received = order.status === 'Received';
            const tone = received ? 'success' : order.status === 'In transit' ? 'info' : 'warning';
            const total = order.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
            return (
              <View key={order.id} style={styles.orderCard}>
                <View style={styles.orderHeader}>
                  <View>
                    <Text style={styles.orderId}>{order.id}</Text>
                    <Text style={styles.orderSupplier}>{order.supplier} · {order.createdAt}</Text>
                  </View>
                  <Badge label={order.status} tone={tone} />
                </View>
                <View style={styles.orderItems}>
                  {order.items.map((item) => (
                    <View key={`${order.id}-${item.id}`} style={styles.orderLine}>
                      <Text style={styles.orderItemName} numberOfLines={1}>{item.name} × {item.quantity}</Text>
                      <Text style={styles.orderItemPrice}>{formatCurrency(item.price * item.quantity)}</Text>
                    </View>
                  ))}
                </View>
                <View style={styles.orderFooter}>
                  <Text style={styles.totalPrice}>{formatCurrency(total)}</Text>
                  {!received && (
                    <ActionButton label="Mark received" icon="package-down" onPress={() => receiveOrder(order.id)} compact />
                  )}
                </View>
              </View>
            );
          }) : (
            <View style={styles.emptyState}>
              <MaterialCommunityIcons name="package-variant" size={28} color={colors.muted} />
              <Text style={styles.emptyText}>Your purchase orders will appear here.</Text>
            </View>
          )}
        </>
      )}
      <Text style={styles.disclaimer}>Inventory and orders are saved to the protected Emecho API. Supplier fulfillment is not connected yet.</Text>

      {reviewVisible && (
        <OrderReviewModal
          visible={reviewVisible}
          onClose={() => setReviewVisible(false)}
          onPlace={submitOrder}
          items={cartItems}
          total={cartTotal}
        />
      )}
    </Page>
  );
}

const styles = {
  inventoryBanner: { minHeight: 118, borderRadius: 18, backgroundColor: colors.greenDark, padding: 17, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  bannerContent: { flex: 1 },
  inventoryEyebrow: { color: colors.lime, fontSize: 9, fontWeight: '900', letterSpacing: 1.4 },
  inventoryTitle: { color: '#FFFFFF', fontSize: 19, fontWeight: '900', marginTop: 7 },
  inventorySubtitle: { color: '#CBD8CE', fontSize: 10, marginTop: 4 },
  viewSwitch: { flexDirection: 'row', backgroundColor: colors.surfaceMuted, padding: 4, borderRadius: 13, marginBottom: 14 },
  viewTab: { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: 10 },
  viewTabSelected: { backgroundColor: colors.surface },
  viewTabText: { color: colors.muted, fontSize: 11, fontWeight: '800' },
  viewTabTextSelected: { color: colors.greenDark },
  barcodeBox: { marginBottom: 12, padding: 13, borderRadius: 13, backgroundColor: colors.greenTint },
  barcodeInputRow: { flexDirection: 'row', alignItems: 'center' },
  barcodeInput: { flex: 1, minWidth: 0, height: 42, marginRight: 8, borderRadius: 10, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, paddingHorizontal: 10, color: colors.ink, fontSize: 11 },
  scanMessage: { color: colors.greenDark, fontSize: 10, marginTop: 7 },
  searchBox: { height: 44, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: 13, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12 },
  searchInput: { flex: 1, height: '100%', color: colors.ink, fontSize: 12, marginLeft: 8 },
  partCard: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: 17, padding: 14, marginBottom: 10 },
  partTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  partIcon: { width: 37, height: 37, backgroundColor: colors.greenTint, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  partName: { color: colors.ink, fontSize: 13, fontWeight: '800', marginTop: 12 },
  sku: { color: colors.muted, fontSize: 10, marginTop: 4 },
  barcodeText: { color: colors.muted, fontSize: 9, marginTop: 3, letterSpacing: 0.3 },
  partFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 13 },
  price: { color: colors.ink, fontWeight: '900', fontSize: 15 },
  quantityControl: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.background, borderRadius: 12, padding: 3 },
  quantityButton: { width: 30, height: 30, alignItems: 'center', justifyContent: 'center' },
  quantityValue: { color: colors.ink, fontSize: 12, fontWeight: '900', minWidth: 20, textAlign: 'center' },
  cartBar: { backgroundColor: colors.greenDark, borderRadius: 17, padding: 14, flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  cartLabel: { color: '#C6D7CC', fontSize: 10, fontWeight: '700' },
  cartAmount: { color: '#FFFFFF', fontSize: 17, fontWeight: '900', marginTop: 3 },
  orderCard: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: 17, padding: 15, marginBottom: 11 },
  orderHeader: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  orderId: { color: colors.ink, fontSize: 13, fontWeight: '900' },
  orderSupplier: { color: colors.muted, fontSize: 10, marginTop: 4 },
  orderItems: { borderTopWidth: 1, borderTopColor: colors.line, borderBottomWidth: 1, borderBottomColor: colors.line, paddingVertical: 10, marginTop: 12 },
  orderLine: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: 4 },
  orderItemName: { color: colors.muted, fontSize: 10, flex: 1, marginRight: 10 },
  orderItemPrice: { color: colors.ink, fontSize: 10, fontWeight: '800' },
  orderFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 11 },
  totalLine: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 14 },
  totalLabel: { color: colors.muted, fontSize: 11, fontWeight: '700' },
  totalPrice: { color: colors.ink, fontSize: 15, fontWeight: '900' },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(20,35,28,0.55)', justifyContent: 'center', padding: 16 },
  modalCard: { backgroundColor: colors.background, borderRadius: 22, padding: 19, maxWidth: 520, width: '100%', alignSelf: 'center', maxHeight: '95%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 17 },
  modalEyebrow: { color: colors.green, fontWeight: '900', fontSize: 9, letterSpacing: 1.2 },
  modalTitle: { color: colors.ink, fontWeight: '900', fontSize: 20, marginTop: 4 },
  fieldLabel: { color: colors.muted, fontSize: 10, fontWeight: '800', marginBottom: 7 },
  supplierOption: { flexDirection: 'row', alignItems: 'center', padding: 11, borderRadius: 12, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, marginBottom: 7 },
  supplierSelected: { borderColor: colors.green, backgroundColor: colors.greenTint },
  supplierText: { color: colors.ink, fontSize: 11, fontWeight: '800', marginLeft: 8 },
  modalNote: { color: colors.muted, fontSize: 10, lineHeight: 15, marginTop: 12 },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', flexWrap: 'wrap', marginTop: 16 },
  emptyState: { alignItems: 'center', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: 17, padding: 24 },
  emptyText: { color: colors.muted, fontSize: 11, textAlign: 'center', marginTop: 9 },
  disclaimer: { color: colors.muted, fontSize: 10, lineHeight: 15, marginTop: 11 },
};
