import * as Yup from 'yup';
import { Strings } from '../constants';

/**
 * A validation schema for the sign up form.
 * @returns {Yup.ObjectSchema}
 */
export const SignupFormSchema = Yup.object().shape({
  name: Yup.string().required(Strings.YupError.requireNameError),
  email: Yup.string()
    .required(Strings.YupError.requireEmailError)
    .email(Strings.YupError.invalidEmailError),
  password: Yup.string().required(Strings.YupError.requirePasswordError)
});
