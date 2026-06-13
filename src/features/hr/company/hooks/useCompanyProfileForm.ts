/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  useUpdateCompanyProfileMutation as useUpdateCompanyProfile,
  useUploadCompanyImageMutation as useUploadCompanyImage
} from 'features/hr/company';
import type { UpdateCompanyProfileDto } from 'features/hr/company';
import { useTranslation } from 'shared/hooks';
import { parseApiError } from 'shared/api/error';
import {
  MAX_IMAGE_SIZE_BYTES,
  MIN_LOGO_DIMENSION,
  MIN_COVER_WIDTH,
  MIN_COVER_HEIGHT,
  SOCIAL_FIELDS,
  normalizeHttpUrl,
  isValidEmail,
  isValidPhone,
  isValidDomain
} from '../model/companyProfileHelpers';
import type { CompanyProfile } from '../model/types';

export interface SnackbarState {
  open: boolean;
  message: string;
  severity: 'success' | 'error';
}

export function useCompanyProfileForm(company: CompanyProfile | null | undefined) {
  const { t } = useTranslation();
  const updateMutation = useUpdateCompanyProfile();
  const uploadImageMutation = useUploadCompanyImage();

  const logoInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  const [isEditing, setIsEditing] = useState(false);
  const [uploadingTarget, setUploadingTarget] = useState<'logo' | 'cover' | 'editor' | null>(null);
  const [formData, setFormData] = useState<UpdateCompanyProfileDto>({});
  const [snackbar, setSnackbar] = useState<SnackbarState>({ open: false, message: '', severity: 'success' });

  // Populate form when data loads
  useEffect(() => {
    if (company) {
      setFormData({
        name: company.name,
        description: company.description || '',
        logoUrl: company.logoUrl || '',
        coverUrl: company.coverUrl || '',
        contactEmail: company.contactEmail || '',
        contactPhone: company.contactPhone || '',
        websiteUrl: company.websiteUrl || '',
        address: company.address || '',
        jobIndustryId: company.jobIndustry?.id || '',
        employeeCount: company.employeeCount || '',
        workingDays: company.workingDays || '',
        primaryDomain: company.primaryDomain || '',
        legalDocs: company.legalDocs || {},
        socialLinks: company.socialLinks || {}
      });
    }
  }, [company]);

  const handleFieldChange = useCallback((field: keyof UpdateCompanyProfileDto, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  }, []);

  const getImageDimensions = useCallback(
    (file: File): Promise<{ width: number; height: number }> =>
      new Promise((resolve, reject) => {
        const objectUrl = URL.createObjectURL(file);
        const image = new window.Image();
        image.onload = () => {
          resolve({ width: image.naturalWidth, height: image.naturalHeight });
          URL.revokeObjectURL(objectUrl);
        };
        image.onerror = () => {
          URL.revokeObjectURL(objectUrl);
          reject(new Error('Không thể đọc kích thước ảnh.'));
        };
        image.src = objectUrl;
      }),
    []
  );

  const validateImageFile = useCallback(
    async (file: File, target: 'logo' | 'cover' | 'editor'): Promise<string | null> => {
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
      if (!allowedTypes.includes(file.type)) return t('companyProfile.invalidImageType', 'Chỉ chấp nhận JPG, JPEG, PNG, GIF và WebP.');
      if (file.size > MAX_IMAGE_SIZE_BYTES) return t('companyProfile.invalidImageSize', 'Kích thước ảnh phải nhỏ hơn 5MB.');
      const { width, height } = await getImageDimensions(file);
      if (target === 'cover' && (width < MIN_COVER_WIDTH || height < MIN_COVER_HEIGHT))
        return t('companyProfile.invalidCoverResolution', 'Ảnh bìa nên tối thiểu 1200x400 để tránh mờ trên màn hình lớn.');
      if (target === 'logo' && (width < MIN_LOGO_DIMENSION || height < MIN_LOGO_DIMENSION))
        return t('companyProfile.invalidLogoResolution', 'Logo nên tối thiểu 256x256 để hiển thị sắc nét.');
      return null;
    },
    [getImageDimensions, t]
  );

  const uploadImageAndGetUrl = useCallback(
    async (file: File, target: 'logo' | 'cover' | 'editor', subfolder: string) => {
      const validationError = await validateImageFile(file, target);
      if (validationError) {
        setSnackbar({ open: true, message: validationError, severity: 'error' });
        throw new Error(validationError);
      }
      setUploadingTarget(target);
      try {
        const result = await uploadImageMutation.mutateAsync({ file, subfolder });
        return result.url;
      } catch {
        const fallbackError = t('companyProfile.uploadFailed', 'Tải ảnh lên thất bại. Vui lòng thử lại.');
        setSnackbar({ open: true, message: fallbackError, severity: 'error' });
        throw new Error(fallbackError);
      } finally {
        setUploadingTarget(null);
      }
    },
    [uploadImageMutation, validateImageFile, t]
  );

  const handleMediaUpload = useCallback(
    async (event: React.ChangeEvent<HTMLInputElement>, target: 'logo' | 'cover') => {
      const file = event.target.files?.[0];
      if (!file) return;
      try {
        const subfolder = target === 'logo' ? 'company-logos' : 'company-covers';
        const uploadedUrl = await uploadImageAndGetUrl(file, target, subfolder);
        handleFieldChange(target === 'logo' ? 'logoUrl' : 'coverUrl', uploadedUrl);
        setSnackbar({
          open: true,
          message:
            target === 'logo'
              ? t('companyProfile.logoUploaded', 'Tải logo lên thành công.')
              : t('companyProfile.coverUploaded', 'Tải ảnh bìa lên thành công.'),
          severity: 'success'
        });
      } catch {
        // uploadImageAndGetUrl already handles snackbar
      } finally {
        event.target.value = '';
      }
    },
    [handleFieldChange, t, uploadImageAndGetUrl]
  );

  const handleSave = async () => {
    const validationErrors: string[] = [];

    const companyName = String(formData.name ?? '').trim();
    if (!companyName) validationErrors.push('Tên công ty là bắt buộc.');
    else if (companyName.length > 255) validationErrors.push('Tên công ty tối đa 255 ký tự.');

    const contactEmail = String(formData.contactEmail ?? '').trim();
    if (contactEmail && !isValidEmail(contactEmail)) validationErrors.push('Email liên hệ không hợp lệ.');

    const contactPhone = String(formData.contactPhone ?? '').trim();
    if (contactPhone && !isValidPhone(contactPhone))
      validationErrors.push('Số điện thoại không hợp lệ. Dùng 8-20 ký tự và chỉ gồm số hoặc +()- khoảng trắng.');

    const websiteUrl = String(formData.websiteUrl ?? '').trim();
    if (websiteUrl && !normalizeHttpUrl(websiteUrl))
      validationErrors.push('URL website không hợp lệ. Vui lòng dùng URL đầy đủ bắt đầu bằng http:// hoặc https://.');

    const address = String(formData.address ?? '').trim();
    if (address.length > 500) validationErrors.push('Địa chỉ tối đa 500 ký tự.');

    const primaryDomain = String(formData.primaryDomain ?? '').trim();
    if (primaryDomain && !isValidDomain(primaryDomain)) validationErrors.push('Tên miền chính không hợp lệ. Ví dụ: company.com');

    const workingDays = String(formData.workingDays ?? '').trim();
    if (workingDays.length > 100) validationErrors.push('Ngày làm việc tối đa 100 ký tự.');

    if (validationErrors.length > 0) {
      setSnackbar({ open: true, message: validationErrors.join(' '), severity: 'error' });
      return;
    }

    const socialLinksInput = (formData.socialLinks ?? {}) as Record<string, string>;
    const invalidSocialField = SOCIAL_FIELDS.find((field) => {
      const value = socialLinksInput[field.key];
      return value && !normalizeHttpUrl(value);
    });
    if (invalidSocialField) {
      setSnackbar({
        open: true,
        message: `URL ${invalidSocialField.label} không hợp lệ. Vui lòng dùng URL đầy đủ bắt đầu bằng http:// hoặc https://.`,
        severity: 'error'
      });
      return;
    }

    try {
      await updateMutation.mutateAsync(formData);
      setIsEditing(false);
      setSnackbar({ open: true, message: t('companyProfile.notify.success'), severity: 'success' });
    } catch (error) {
      const parsed = parseApiError(error, t('companyProfile.notify.error'));
      setSnackbar({ open: true, message: parsed.message, severity: 'error' });
    }
  };

  const handleCancel = () => {
    if (company) {
      setFormData({
        name: company.name,
        description: company.description || '',
        logoUrl: company.logoUrl || '',
        coverUrl: company.coverUrl || '',
        contactEmail: company.contactEmail || '',
        contactPhone: company.contactPhone || '',
        websiteUrl: company.websiteUrl || '',
        address: company.address || '',
        jobIndustryId: company.jobIndustry?.id || '',
        employeeCount: company.employeeCount || '',
        workingDays: company.workingDays || '',
        primaryDomain: company.primaryDomain || '',
        legalDocs: company.legalDocs || {},
        socialLinks: company.socialLinks || {}
      });
    }
    setIsEditing(false);
  };

  const submitValidationErrors = useMemo(() => {
    if (!company) return [] as string[];
    const errors: string[] = [];
    const legalDocs = (company.legalDocs ?? {}) as Record<string, unknown>;
    const taxCode = String(legalDocs.tax_code ?? '').trim();
    const businessLicenseUrl = String(legalDocs.business_license_url ?? '').trim();
    if (!String(company.name ?? '').trim()) errors.push('Tên công ty là bắt buộc.');
    if (!company.jobIndustry?.id) errors.push('Ngành nghề là bắt buộc.');
    if (!String(company.primaryDomain ?? '').trim()) errors.push('Tên miền chính là bắt buộc.');
    if (!taxCode) errors.push('Mã số thuế là bắt buộc.');
    else if (!/^\d{10}(\d{3})?$/.test(taxCode)) errors.push('Mã số thuế phải gồm đúng 10 hoặc 13 chữ số.');
    if (!businessLicenseUrl) errors.push('URL giấy phép kinh doanh là bắt buộc.');
    else {
      try {
        const parsed = new URL(businessLicenseUrl);
        if (!['http:', 'https:'].includes(parsed.protocol))
          errors.push('URL giấy phép kinh doanh phải bắt đầu bằng http:// hoặc https://.');
      } catch {
        errors.push('URL giấy phép kinh doanh không hợp lệ.');
      }
    }
    return errors;
  }, [company]);

  return {
    isEditing,
    setIsEditing,
    formData,
    handleFieldChange,
    snackbar,
    setSnackbar,
    uploadingTarget,
    logoInputRef,
    coverInputRef,
    uploadImageAndGetUrl,
    handleMediaUpload,
    handleSave,
    handleCancel,
    submitValidationErrors,
    updateMutation,
    uploadImageMutation
  };
}
