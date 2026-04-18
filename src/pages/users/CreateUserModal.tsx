import { Modal, Form, Input, Select, Button, message, Row, Col } from 'antd'
import { useAppDispatch } from '@redux/store'
import { createUser } from '@redux/features/user'
import type { CreateUserRequest } from '@redux/features/user'

interface Props {
  open: boolean
  onClose: () => void
}

export default function CreateUserModal({ open, onClose }: Props) {
  const dispatch = useAppDispatch()
  const [form] = Form.useForm<CreateUserRequest>()

  const handleSubmit = async () => {
    const values = await form.validateFields()
    await dispatch(createUser(values)).unwrap()
    message.success('Utilisateur créé. Un email de configuration a été envoyé.')
    form.resetFields()
    onClose()
  }

  return (
    <Modal
      title="Nouvel utilisateur"
      open={open}
      onCancel={() => {
        form.resetFields()
        onClose()
      }}
      footer={[
        <Button
          key="cancel"
          onClick={() => {
            form.resetFields()
            onClose()
          }}
        >
          Annuler
        </Button>,
        <Button key="submit" type="primary" onClick={handleSubmit}>
          Créer et envoyer l'invitation
        </Button>,
      ]}
      destroyOnHidden
      width={560}
    >
      <Form form={form} layout="vertical" initialValues={{ role: 'USER' }}>
        <Row gutter={12}>
          <Col span={12}>
            <Form.Item
              name="firstName"
              label="Prénom"
              rules={[{ required: true, message: 'Requis' }]}
            >
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="lastName" label="Nom" rules={[{ required: true, message: 'Requis' }]}>
              <Input />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item
          name="username"
          label="Identifiant"
          rules={[{ required: true, message: 'Requis' }]}
        >
          <Input placeholder="ex: ahmed.benali" />
        </Form.Item>

        <Form.Item
          name="email"
          label="Email"
          rules={[
            { required: true, message: 'Requis' },
            { type: 'email', message: 'Email invalide' },
          ]}
        >
          <Input placeholder="ahmed@example.com" />
        </Form.Item>

        <Row gutter={12}>
          <Col span={12}>
            <Form.Item name="phone" label="Téléphone">
              <Input placeholder="+212 6XX XXX XXX" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="department" label="Département">
              <Input placeholder="ex: Travaux, Admin…" />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item name="role" label="Rôle" rules={[{ required: true }]}>
          <Select
            options={[
              { label: 'Administrateur', value: 'ADMIN' },
              { label: 'Manager', value: 'MANAGER' },
              { label: 'Utilisateur', value: 'USER' },
            ]}
          />
        </Form.Item>

        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: -8 }}>
          Un email sera envoyé automatiquement à l'utilisateur pour définir son mot de passe.
        </div>
      </Form>
    </Modal>
  )
}
