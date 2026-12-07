import { useRef } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Controller, useForm } from 'react-hook-form';
import { Button, HelperText, Text, TextInput } from 'react-native-paper';
import { Layout, Section } from '../components/Layout';
import type { Routes } from '../navigation/routes';
import { useDniScan } from '../hooks/useDniScan';
import type { DniCodeReader } from '../services/dniCodeReader';
import { useAppStore } from '../store/useAppStore';
import type { DniData } from '../types/domain';

const fields = [
  { name: 'numeroDocumento', label: 'Número de documento', required: true },
  { name: 'apellido', label: 'Apellido', required: true },
  { name: 'nombre', label: 'Nombre', required: true },
  { name: 'sexo', label: 'Sexo', required: false },
  { name: 'fechaNacimiento', label: 'Fecha de nacimiento', required: false },
  { name: 'fechaEmision', label: 'Fecha de emisión', required: false },
] as const;

function formValues(data?: Partial<DniData> | null): Required<DniData> {
  return {
    numeroDocumento: data?.numeroDocumento ?? '',
    apellido: data?.apellido ?? '',
    nombre: data?.nombre ?? '',
    sexo: data?.sexo ?? '',
    fechaNacimiento: data?.fechaNacimiento ?? '',
    fechaEmision: data?.fechaEmision ?? '',
  };
}

type Props = NativeStackScreenProps<Routes, 'Dni'> & { CodeReader: DniCodeReader };

export function DniScreen({ navigation, CodeReader }: Props) {
  const { dniData, setDniData, clearDniData } = useAppStore();
  const { control, handleSubmit, reset } = useForm({ defaultValues: formValues(dniData) });
  const hasReview = useRef(!!dniData);
  const scan = useDniScan(data => {
    reset(formValues(data));
    hasReview.current = true;
  });

  function cancelScan() {
    scan.stop();
    if (!hasReview.current) navigation.goBack();
  }

  const save = handleSubmit(data => {
    setDniData({
      numeroDocumento: data.numeroDocumento.trim(),
      apellido: data.apellido.trim(),
      nombre: data.nombre.trim(),
      ...(data.sexo.trim() ? { sexo: data.sexo.trim() } : {}),
      ...(data.fechaNacimiento.trim() ? { fechaNacimiento: data.fechaNacimiento.trim() } : {}),
      ...(data.fechaEmision.trim() ? { fechaEmision: data.fechaEmision.trim() } : {}),
    });
    navigation.goBack();
  });

  return (
    <Layout>
      {scan.scanning ? (
        <>
          <CodeReader onCodes={scan.readCodes} onCancel={cancelScan} />
          {scan.error && <Text accessibilityLiveRegion="polite">{scan.error}</Text>}
          <Button onPress={() => {
            hasReview.current = true;
            scan.stop();
          }}>Cargar DNI manualmente</Button>
        </>
      ) : (
        <>
          <Button mode="outlined" icon="camera" onPress={scan.start}>Volver a escanear</Button>
          <Section title="Datos del documento">
            {fields.map(({ name, label, required }) => (
              <Controller key={name} control={control} name={name}
                rules={{
                  validate: value => {
                    if (required && !value.trim()) return 'Completá este campo.';
                    if (name === 'numeroDocumento' && !/^\d{7,8}$/.test(value.trim())) return 'Ingresá 7 u 8 dígitos.';
                    return true;
                  },
                }}
                render={({ field, fieldState }) => (
                  <>
                    <TextInput mode="outlined" label={label} onChangeText={field.onChange}
                      onBlur={field.onBlur} value={field.value} error={!!fieldState.error}
                      keyboardType={name === 'numeroDocumento' ? 'number-pad' : 'default'} />
                    {fieldState.error && <HelperText type="error">{fieldState.error.message}</HelperText>}
                  </>
                )} />
            ))}
          </Section>
          <Button mode="contained" onPress={() => void save()}>Guardar DNI</Button>
          <Button onPress={() => {
            clearDniData();
            reset(formValues());
            navigation.goBack();
          }}>Borrar datos del DNI</Button>
        </>
      )}
    </Layout>
  );
}
