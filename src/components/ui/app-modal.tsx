'use client';

import { Modal, type ModalProps } from 'antd';

export function AppModal({ centered = true, ...props }: ModalProps) {
  return <Modal centered={centered} {...props} />;
}
