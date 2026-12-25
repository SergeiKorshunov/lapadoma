import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowUpRight, Lock, Mail } from 'lucide-react';
import { AuthLayout } from '@/components/auth/AuthLayout/AuthLayout';
import authStyles from '@/components/auth/authForm.module.css';
import { Button, Input } from '@/components/ui';
import { DEMO_ACCOUNT } from '@/data/demoAccount';
import { SHELTER_CONTACT } from '@/data/reference';
import { useAuth } from '@/hooks/useAuth';
import { isValidEmail, useForm } from '@/hooks/useForm';

const INITIAL_VALUES = {
  email: '',
  password: '',
};

/** Валидация формы входа: возвращает только поля с ошибками. */
function validateLogin(values) {
  const errors = {};

  if (!values.email.trim()) {
    errors.email = 'Введите email';
  } else if (!isValidEmail(values.email)) {
    errors.email = 'Проверьте формат email, например name@example.com';
  }

  if (!values.password) {
    errors.password = 'Введите пароль';
  } else if (values.password.length < 6) {
    errors.password = 'Пароль должен быть не короче 6 символов';
  }

  return errors;
}

export function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Куда вернуть пользователя после входа: PrivateRoute сохранил это в location.state.from.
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
    setValues,
    clearErrors,
  } = useForm({
    initialValues: INITIAL_VALUES,
    validate: validateLogin,
    onSubmit: async (formValues) => {
      await login({
        email: formValues.email,
        password: formValues.password,
      });
      navigate(redirectTo, { replace: true });
    },
  });

  // Если пользователь уже вошёл, форма входа ему не нужна.
  if (user) return <Navigate to="/account" replace />;

  const fillDemo = () => {
    setValues({
      email: DEMO_ACCOUNT.email,
      password: DEMO_ACCOUNT.password,
    });
    clearErrors();
  };

  return (
    <>
      <title>Вход — ЛапаДома</title>

      <AuthLayout
        title="С возвращением"
        subtitle="Войдите, чтобы управлять объявлениями и следить за судьбой питомцев."
        image="/images/animals/luna.svg"
        imageAlt="Луна — чёрно-белая кошка из приюта"
        quote="У каждого хвоста должна быть своя дверь."
      >
        <form className={authStyles.form} onSubmit={handleSubmit} noValidate>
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
            placeholder="Введите пароль"
            autoComplete="current-password"
            value={values.password}
            onChange={handleChange}
            onBlur={handleBlur}
            error={getError('password')}
            required
          />

          <div className={authStyles.row}>
            <span className={authStyles.sessionNote}>
              Сессия сохранится в этом браузере
            </span>
            <a className={authStyles.helpLink} href={`mailto:${SHELTER_CONTACT.email}`}>
              Нужна помощь?
            </a>
          </div>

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
            loadingLabel="Входим…"
            className={authStyles.submit}
          >
            Войти
          </Button>
        </form>

        <div className={authStyles.demoBox}>
          <div>
            <p className={authStyles.demoLabel}>Демо-аккаунт</p>
            <p className={authStyles.demoCredentials}>
              <code>{DEMO_ACCOUNT.email}</code> · <code>{DEMO_ACCOUNT.password}</code>
            </p>
          </div>
          <button type="button" className={authStyles.demoFill} onClick={fillDemo}>
            Подставить
          </button>
        </div>

        <div className={authStyles.divider}>или</div>

        <Button as={Link} to="/register" variant="secondary" size="lg" fullWidth>
          Создать аккаунт
        </Button>

        <p className={authStyles.footnote}>
          Впервые у нас?{' '}
          <Link className={authStyles.footnoteLink} to="/">
            Посмотреть питомцев
          </Link>
        </p>
      </AuthLayout>
    </>
  );
}
