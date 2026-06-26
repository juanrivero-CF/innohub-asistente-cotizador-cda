import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Font,
} from "@react-pdf/renderer";
import type { Cotizacion } from "@/lib/types";

Font.register({
  family: "Helvetica",
  fonts: [],
});

const CF_GREEN = "#2E7D32";
const CF_GRAY = "#6B7280";
const CF_BORDER = "#E5E7EB";
const CF_TEXT = "#111827";

const styles = StyleSheet.create({
  page: {
    fontFamily: "Helvetica",
    fontSize: 10,
    color: CF_TEXT,
    padding: 40,
    backgroundColor: "#FFFFFF",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 24,
    paddingBottom: 16,
    borderBottomWidth: 2,
    borderBottomColor: CF_GREEN,
  },
  headerLeft: {
    flex: 1,
  },
  companyName: {
    fontSize: 18,
    fontWeight: "bold",
    color: CF_GREEN,
    marginBottom: 2,
  },
  companyTagline: {
    fontSize: 9,
    color: CF_GRAY,
  },
  headerRight: {
    alignItems: "flex-end",
  },
  quoteTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: CF_TEXT,
    marginBottom: 4,
  },
  quoteNumber: {
    fontSize: 12,
    color: CF_GREEN,
    fontWeight: "bold",
  },
  quoteDate: {
    fontSize: 9,
    color: CF_GRAY,
    marginTop: 2,
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 10,
    fontWeight: "bold",
    color: CF_GREEN,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 6,
    paddingBottom: 3,
    borderBottomWidth: 1,
    borderBottomColor: CF_BORDER,
  },
  infoRow: {
    flexDirection: "row",
    marginBottom: 3,
  },
  infoLabel: {
    width: 100,
    fontSize: 9,
    color: CF_GRAY,
    fontWeight: "bold",
  },
  infoValue: {
    flex: 1,
    fontSize: 9,
    color: CF_TEXT,
  },
  table: {
    marginTop: 4,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: CF_GREEN,
    padding: "6 4",
    borderRadius: 2,
  },
  tableHeaderCell: {
    color: "#FFFFFF",
    fontSize: 9,
    fontWeight: "bold",
  },
  tableRow: {
    flexDirection: "row",
    padding: "5 4",
    borderBottomWidth: 1,
    borderBottomColor: CF_BORDER,
  },
  tableRowAlt: {
    backgroundColor: "#F9FAFB",
  },
  colCodigo: { width: "10%" },
  colNombre: { width: "40%" },
  colCantidad: { width: "10%", textAlign: "center" },
  colPrecioUnit: { width: "20%", textAlign: "right" },
  colTotal: { width: "20%", textAlign: "right" },
  totalsSection: {
    marginTop: 8,
    alignItems: "flex-end",
  },
  totalsBox: {
    width: 220,
    borderWidth: 1,
    borderColor: CF_BORDER,
    borderRadius: 4,
  },
  totalsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: "5 10",
    borderBottomWidth: 1,
    borderBottomColor: CF_BORDER,
  },
  totalsRowFinal: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: "6 10",
    backgroundColor: CF_GREEN,
    borderRadius: "0 0 3 3",
  },
  totalsLabel: {
    fontSize: 9,
    color: CF_GRAY,
  },
  totalsValue: {
    fontSize: 9,
    color: CF_TEXT,
    fontWeight: "bold",
  },
  totalFinalLabel: {
    fontSize: 11,
    color: "#FFFFFF",
    fontWeight: "bold",
  },
  totalFinalValue: {
    fontSize: 11,
    color: "#FFFFFF",
    fontWeight: "bold",
  },
  observacionesBox: {
    marginTop: 16,
    padding: 10,
    backgroundColor: "#F9FAFB",
    borderRadius: 4,
    borderWidth: 1,
    borderColor: CF_BORDER,
  },
  footer: {
    position: "absolute",
    bottom: 30,
    left: 40,
    right: 40,
    textAlign: "center",
    fontSize: 8,
    color: CF_GRAY,
    borderTopWidth: 1,
    borderTopColor: CF_BORDER,
    paddingTop: 8,
  },
});

function formatCLP(amount: number): string {
  return `$ ${amount.toLocaleString("es-CL")}`;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("es-CL", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

interface Props {
  cotizacion: Cotizacion;
}

export function QuotationDocument({ cotizacion }: Props) {
  return (
    <Document
      title={`Cotización ${cotizacion.numero}`}
      author="ComunidadFeliz CDA"
    >
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.companyName}>ComunidadFeliz</Text>
            <Text style={styles.companyTagline}>Control de Acceso</Text>
          </View>
          <View style={styles.headerRight}>
            <Text style={styles.quoteTitle}>COTIZACIÓN</Text>
            <Text style={styles.quoteNumber}>{cotizacion.numero}</Text>
            <Text style={styles.quoteDate}>
              {formatDate(cotizacion.created_at)}
            </Text>
          </View>
        </View>

        {/* Datos del cliente */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Datos del Cliente</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Cliente:</Text>
            <Text style={styles.infoValue}>{cotizacion.cliente_nombre}</Text>
          </View>
          {cotizacion.cliente_empresa && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Empresa:</Text>
              <Text style={styles.infoValue}>{cotizacion.cliente_empresa}</Text>
            </View>
          )}
          {cotizacion.cliente_email && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Email:</Text>
              <Text style={styles.infoValue}>{cotizacion.cliente_email}</Text>
            </View>
          )}
          {cotizacion.cliente_telefono && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Teléfono:</Text>
              <Text style={styles.infoValue}>
                {cotizacion.cliente_telefono}
              </Text>
            </View>
          )}
        </View>

        {/* Datos del proyecto */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Proyecto</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Edificio:</Text>
            <Text style={styles.infoValue}>{cotizacion.edificio_nombre}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Dirección:</Text>
            <Text style={styles.infoValue}>
              {cotizacion.edificio_direccion}
            </Text>
          </View>
        </View>

        {/* Tabla de productos */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Detalle de Productos y Servicios
          </Text>
          <View style={styles.table}>
            <View style={styles.tableHeader}>
              <Text style={[styles.tableHeaderCell, styles.colCodigo]}>
                Código
              </Text>
              <Text style={[styles.tableHeaderCell, styles.colNombre]}>
                Descripción
              </Text>
              <Text style={[styles.tableHeaderCell, styles.colCantidad]}>
                Cant.
              </Text>
              <Text style={[styles.tableHeaderCell, styles.colPrecioUnit]}>
                P. Unitario
              </Text>
              <Text style={[styles.tableHeaderCell, styles.colTotal]}>
                Total
              </Text>
            </View>
            {cotizacion.items.map((item, i) => (
              <View
                key={i}
                style={[styles.tableRow, i % 2 === 1 ? styles.tableRowAlt : {}]}
              >
                <Text style={[{ fontSize: 9 }, styles.colCodigo]}>
                  {item.codigo}
                </Text>
                <Text style={[{ fontSize: 9 }, styles.colNombre]}>
                  {item.nombre}
                </Text>
                <Text style={[{ fontSize: 9 }, styles.colCantidad]}>
                  {item.cantidad}
                </Text>
                <Text style={[{ fontSize: 9 }, styles.colPrecioUnit]}>
                  {formatCLP(item.precio_unitario)}
                </Text>
                <Text style={[{ fontSize: 9 }, styles.colTotal]}>
                  {formatCLP(item.precio_total)}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Totales */}
        <View style={styles.totalsSection}>
          <View style={styles.totalsBox}>
            <View style={styles.totalsRow}>
              <Text style={styles.totalsLabel}>Subtotal</Text>
              <Text style={styles.totalsValue}>
                {formatCLP(cotizacion.subtotal)}
              </Text>
            </View>
            {cotizacion.descuento_pct > 0 && (
              <View style={styles.totalsRow}>
                <Text style={styles.totalsLabel}>
                  Descuento ({cotizacion.descuento_pct}%)
                </Text>
                <Text style={styles.totalsValue}>
                  -
                  {formatCLP(
                    (cotizacion.subtotal * cotizacion.descuento_pct) / 100
                  )}
                </Text>
              </View>
            )}
            <View style={styles.totalsRowFinal}>
              <Text style={styles.totalFinalLabel}>TOTAL (IVA incl.)</Text>
              <Text style={styles.totalFinalValue}>
                {formatCLP(cotizacion.total)}
              </Text>
            </View>
          </View>
        </View>

        {/* Observaciones */}
        {cotizacion.observaciones && (
          <View style={styles.observacionesBox}>
            <Text
              style={[
                styles.sectionTitle,
                { borderBottomWidth: 0, marginBottom: 4 },
              ]}
            >
              Observaciones
            </Text>
            <Text style={{ fontSize: 9, color: CF_GRAY, lineHeight: 1.5 }}>
              {cotizacion.observaciones}
            </Text>
          </View>
        )}

        {/* Footer */}
        <Text style={styles.footer}>
          ComunidadFeliz — Control de Acceso | Esta cotización tiene validez de
          30 días desde su emisión
        </Text>
      </Page>
    </Document>
  );
}
