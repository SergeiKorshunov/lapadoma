import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowUpRight, Lock, Mail, User } from 'lucide-react';
import { AuthLayout } from '@/components/auth/AuthLayout/AuthLayout';
import authStyles from '@/components/auth/authForm.module.css';
import { Button, Checkbox, Input } from '@/components/ui';
import { useAuth } from '@/hooks/useAuth';
import { isValidEmail, useForm } from '@/hooks/useForm';

const INITIAL_VALUES = {
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
  consent: false,
};

function validateRegister(values) {
  const errors = {};

  if (!values.name.trim()) {
    errors.name = 'Введите имя';
  } else if (values.name.trim().length < 2) {
    errors.name = 'Имя должно содержать минимум 2 символа';
  }

  if (!values.email.trim()) {
    errors.email = 'Введите email';
  } else if (!isValidEmail(values.email)) {
    errors.email = 'Проверьте формат email, например name@example.com';
  }

  if (!values.password) {
    errors.password = 'Придумайте пароль';
  } else if (values.password.length < 6) {
    errors.password = 'Пароль должен быть не короче 6 символов';
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = 'Повторите пароль';
  } else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = 'Пароли не совпадают';
  }

  if (!values.consent) {
    errors.consent = 'Нужно согласие на обработку персональных данных';
  }

  return errors;
}

export function RegisterPage() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from;
  const redirectTo = from ? `${from.pathname}${from.search ?? ''}` : '/account';

  const {
    values,
    handleChange,
    handleBlur,
    handleSubmit,
    getError,
    isSubmitting,
    submitError,
  } = useForm({
    initialValues: INITIAL_VALUES,
    validate: validateRegister,
    onSubmit: async (formValues) => {
      await register({
        name: formValues.name.trim(),
        email: formValues.email,
        password: formValues.password,
      });
      navigate(redirectTo, { replace: true });
    },
  });

  if (user) return <Navigate to="/account" replace />;

  return (
    <>
      <title>Регистрация — ЛапаДома</title>

      <AuthLayout
        title="Создайте аккаунт"
        subtitle="Он понадобится, чтобы пристроить питомца и управлять своими объявлениями."
        image="/images/animals/maya.svg"
        imageAlt="Майя — золотистый ретривер из приюта"
        quote="Хорошие истории начинаются с простого «давай попробуем»."
      >
        <form className={authStyles.form} onSubmit={handleSubmit} noValidate>
          <Input
            label="Имя"
            name="name"
            type="text"
            icon={User}
            placeholder="Как к вам обращаться"
            autoComplete="name"
            value={values.name}
            onChange={handleChange}
            onBlur={handleBlur}
            error={getError('name')}
            required
          />
          <Input
            label="Email"
            name="email"
            type="email"
            icon={Mail}
            placeholder="you@example.com"
            autoComplete="email"
            value={values.email}
            onChange={handleChange}
            onBlur={handleBlur}
            error={getError('email')}
            required
          />
          <Input
            label="Пароль"
            name="password"
            type="password"
            icon={Lock}
            placeholder="Придумайте пароль"
            autoComplete="new-password"
            hint="Минимум 6 символов."
            value={values.password}
            onChange={handleChange}
            onBlur={handleBlur}
            error={getError('password')}
            required
          />
          <Input
            label="Повторите пароль"
            name="confirmPassword"
            type="password"
            icon={Lock}
            placeholder="Ещё раз"
            autoComplete="new-password"
            value={values.confirmPassword}
            onChange={handleChange}
            onBlur={handleBlur}
            error={getError('confirmPassword')}
            required
          />

          <Checkbox
            label="Соглашаюсь на обработку персональных данных"
            name="consent"
            checked={values.consent}
            onChange={handleChange}
            error={getError('consent')}
          />

          {submitError && (
            <p className={authStyles.formError} role="alert">
              {submitError}
            </p>
          )}

          <Button
            type="submit"
            size="lg"
            fullWidth
            rightIcon={ArrowUpRight}
            isLoading={isSubmitting}
            loadingLabel="Создаём аккаунт…"
            className={authStyles.submit}
          >
            Зарегистрироваться
          </Button>
        </form>

        <div className={authStyles.divider}>или</div>

        <Button as={Link} to="/login" variant="secondary" size="lg" fullWidth>
          Войти в существующий аккаунт
        </Button>
      </AuthLayout>
    </>
  );
}
